import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useConfirm } from "@/hooks/useConfirm";
import {
  DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext, verticalListSortingStrategy, useSortable, arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { PhoneShell } from "@/components/PhoneShell";
import { useDesktopWeb } from "@/hooks/useDesktopWeb";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  FullScreenSheet, FullScreenSheetHeader, FullScreenSheetScroll, FullScreenSheetFooter,
} from "@/components/ui/full-screen-sheet";
import {
  Plus, Loader2, Apple, Search, Trash2, ChevronDown, ChevronUp, GripVertical, UserPlus, Check, CalendarDays, Send, Pencil,
} from "lucide-react";
import { porukaGreske } from "@/lib/errorMessage";
import { toast } from "sonner";
import { usePretplataLock } from "@/components/pretplata/usePretplataLock";
import { useZakljucanaZona } from "@/components/pretplata/useZakljucanaZona";
import { DodelaVezbacu } from "@/components/trainer/web/vezbaci/DodelaVezbacu";
import { LockMark } from "@/components/pretplata/LockMark";
import { OBLASTI } from "@/components/pretplata/oblastiZakljucanja";
import { useAuth } from "@/hooks/useAuth";

// ---- Namirnice na komad, 1:1 sa iOS Design/Komadi.swift ----
// Baza cuva grame. Komad je samo nacin unosa i prikaza.

/** Tezina komada; null kad se meri u gramima. 1 je podrazumevana vrednost kolone, ne tezina. */
const tezinaKomada = (unit: string | null | undefined, gramaPoKomadu: number | null | undefined) =>
  unit === "kom" && gramaPoKomadu != null && gramaPoKomadu > 1 ? gramaPoKomadu : null;

/** Broj komada kad grami padaju na ceo ili pola komada; inace null. */
const brojKomada = (grami: number, komad: number | null) => {
  if (komad == null || grami <= 0) return null;
  const n = Math.round((grami / komad) * 2) / 2;
  return n >= 0.5 && Math.abs(n * komad - grami) <= 0.5 ? n : null;
};

/** 2 -> "2", 1.5 -> "1,5". */
const cifra = (n: number) => {
  const z = Math.round(n * 10) / 10;
  return Number.isInteger(z) ? String(z) : z.toFixed(1).replace(".", ",");
};

/** "2 kom" za cele i polovine komada, inace "110 g". */
const kolicinaTekst = (grami: number, komad: number | null) => {
  const n = brojKomada(grami, komad);
  return n != null ? `${cifra(n)} kom` : `${cifra(grami)} g`;
};

/** Grami za polje i upis, bez repa od mnozenja decimala. */
const gramiTekst = (g: number) => String(Math.round(g * 100) / 100);

/** Povratak na komade poravnava grame na pola komada. */
const poravnajNaKomad = (grami: number, komad: number) =>
  Math.max(0.5, Math.round((grami / komad) * 2) / 2) * komad;

const PrekidacJedinice = ({ naKomad, onChange }: { naKomad: boolean; onChange: (v: boolean) => void }) => (
  <div role="group" aria-label="Način unosa" className="grid grid-cols-2 gap-1 rounded-full border border-hairline bg-surface-2 p-[3px]">
    {([["Na komad", true], ["U gramima", false]] as const).map(([natpis, vrednost]) => (
      <button
        key={natpis}
        type="button"
        onClick={() => onChange(vrednost)}
        aria-pressed={naKomad === vrednost}
        className={cn(
          "h-8 rounded-full border text-[12px] font-semibold transition",
          naKomad === vrednost
            ? "border-primary/40 bg-primary/25 text-foreground"
            : "border-transparent text-muted-foreground hover:text-foreground",
        )}
      >
        {natpis}
      </button>
    ))}
  </div>
);

/** Unos broja komada dodirom, uz dodatak pola komada. Javlja grame. */
const IzborKomada = ({ grami, komad, onChange }: { grami: number; komad: number; onChange: (g: number) => void }) => {
  const broj = Math.max(0.5, Math.round((grami / komad) * 2) / 2);
  const celih = Math.floor(broj);
  const pola = broj - celih >= 0.5;
  const postavi = (n: number) => onChange(Math.max(0.5, n) * komad);
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <span className="fig text-[34px] leading-none">{cifra(broj)}</span>
            <span className="text-[14px] font-semibold text-muted-foreground">kom</span>
          </div>
          <div className="mt-1 text-[11.5px] text-muted-foreground tnum">
            {cifra(broj * komad)} g · jedan komad {cifra(komad)} g
          </div>
        </div>
        <button
          type="button"
          aria-label="Pola komada više"
          aria-pressed={pola}
          // Bez celih komada pola ne moze da se skine: ostala bi nula.
          onClick={() => postavi(pola ? Math.max(celih, 1) : celih + 0.5)}
          className={cn(
            "h-9 w-[62px] shrink-0 rounded-full border text-[13px] font-semibold transition",
            pola ? "border-primary/40 bg-primary/25 text-foreground" : "border-hairline bg-surface-2 text-muted-foreground hover:text-foreground",
          )}
        >
          + ½
        </button>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
          const izabran = celih === n;
          return (
            <button
              key={n}
              type="button"
              aria-pressed={izabran}
              // Dodir na izabran broj uz ukljuceno pola ostavlja samo pola komada.
              onClick={() => {
                if (izabran) { if (pola) postavi(0.5); } else postavi(n + (pola ? 0.5 : 0));
              }}
              className={cn(
                "h-9 rounded-full border text-[15px] font-semibold tnum transition",
                izabran ? "border-primary/40 bg-primary/25 text-foreground" : "border-hairline bg-surface-2 text-muted-foreground hover:text-foreground",
              )}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// Jedinice koje baza prima (food_items_unit_check).
const JEDINICE = [
  { v: "g", l: "Grami" },
  { v: "ml", l: "Mililitri" },
  { v: "kom", l: "Na komad" },
] as const;

// Podrazumevane kategorije kad spisak namirnica jos nije stigao (iOS NovaNamirnicaView).
const KATEGORIJE_NAMIRNICA = [
  "Meso", "Riba", "Jaja i mleko", "Povrće", "Voće", "Ugljeni hidrati", "Mahunarke",
  "Orašasti plodovi", "Masnoće i ulja", "Začini i dodaci", "Pića", "Suplementi",
  "Gotova jela", "Slatkiši",
];

// Redosled dana kao na iOS-u: ponedeljak prvi. U bazi je nedelja 0.
const NEDELJA_OD_PONEDELJKA = [1, 2, 3, 4, 5, 6, 0];

// "cevapi" nalazi "Ćevapi". Slovo đ se ne rastavlja, pa ide na oba nacina kucanja.
const kljucPretrage = (s: string, dj: boolean) =>
  s.toLowerCase().replace(/đ/g, dj ? "dj" : "d").normalize("NFD").replace(/[̀-ͯ]/g, "");
const pogadja = (tekst: string, upit: string) =>
  kljucPretrage(tekst, true).includes(kljucPretrage(upit, true))
  || kljucPretrage(tekst, false).includes(kljucPretrage(upit, false));

const KOLONE_NAMIRNICE =
  "id, name, category, unit, grams_per_unit, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, serving_size_g, is_vegan, is_gluten_free, is_posno";

type Day = { id: string; day_number: number; name: string };
type Meal = { id: string; day_id: string; meal_order: number; name: string; time_hint: string | null };
type Food = {
  id: string;
  name: string;
  category: string | null;
  // "kom" kad se broji na komad; tada grams_per_unit nosi tezinu komada.
  unit?: string | null;
  grams_per_unit?: number | null;
  kcal_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
  serving_size_g: number | null;
  is_vegan: boolean | null;
  is_gluten_free: boolean | null;
  is_posno: boolean | null;
};
type MealItem = {
  id: string; meal_id: string; food_id: string; grams: number; item_order: number;
  food_items: Food | null;
};
type Athlete = { id: string; full_name: string | null; email: string };
type Schedule = { weekday: number; day_id: string | null };

const WEEKDAYS = ["Ned", "Pon", "Uto", "Sre", "Čet", "Pet", "Sub"];

const macros = (item: MealItem) => {
  const f = item.food_items;
  if (!f) return { kcal: 0, p: 0, c: 0, fat: 0 };
  const r = item.grams / 100;
  return {
    kcal: Math.round(f.kcal_per_100g * r),
    p: Math.round(f.protein_per_100g * r * 10) / 10,
    c: Math.round(f.carbs_per_100g * r * 10) / 10,
    fat: Math.round(f.fat_per_100g * r * 10) / 10,
  };
};

type NutritionBuilderMode = "template" | "assigned";

// Sortable wrapper za red namirnice - isti obrazac kao SortableExerciseRow u
// ProgramBuilderNew.tsx, radi konzistentnosti: drag handle je SAMO ikonica
// (render prop daje attributes/listeners/ref), ne ceo red.
function SortableFoodItemRow({
  id,
  children,
}: {
  id: string;
  children: (handle: {
    setActivatorNodeRef: (el: HTMLElement | null) => void;
    attributes: ReturnType<typeof useSortable>["attributes"];
    listeners: ReturnType<typeof useSortable>["listeners"];
    isDragging: boolean;
  }) => ReactNode;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id });
  // WebkitTouchCallout + select-none na CELOM redu - dugi pritisak na hendl inace
  // moze da okine iOS native selekciju teksta susednog sadrzaja (Copy/Look Up meni)
  // umesto da pokrene drag. touch-action:none je SAMO na hendlu: na celom redu je
  // gasio skrol stranice cim prst krene preko kartice (skrol je radio samo sa ivice).
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    WebkitTouchCallout: "none" as const,
  };
  return (
    <div ref={setNodeRef} style={style} className="select-none">
      {children({ setActivatorNodeRef, attributes, listeners: listeners ?? {}, isDragging })}
    </div>
  );
}

const NutritionBuilder = ({ mode = "template" }: { mode?: NutritionBuilderMode }) => {
  const { locked, openLock, guard } = usePretplataLock();
  const zona = useZakljucanaZona();
  const params = useParams<{ id?: string; assignedId?: string; athleteId?: string }>();
  // parentId = template_id (sablon) ili assigned_plan_id (dodeljeni plan).
  const parentId = mode === "assigned" ? params.assignedId : params.id;
  const athleteId = params.athleteId;
  // Config sloj: tabele/parent kolona izvedene iz moda. Nutrition NEMA istoriju,
  // pa je brisanje uvek pravi DELETE (nema soft-delete kao kod programa).
  // parentCol se koristi SAMO na daysTable i scheduleTable; obroci se vezu preko
  // day_id, stavke preko meal_id (isti nazivi u oba sveta).
  const cfg = mode === "assigned"
    ? {
        parentTable: "assigned_nutrition_plans",
        daysTable: "assigned_nutrition_days",
        mealsTable: "assigned_nutrition_meals",
        itemsTable: "assigned_nutrition_meal_items",
        scheduleTable: "assigned_nutrition_week_schedule",
        parentCol: "assigned_plan_id",
      } as const
    : {
        parentTable: "nutrition_plan_templates",
        daysTable: "nutrition_plan_days",
        mealsTable: "nutrition_plan_meals",
        itemsTable: "nutrition_plan_meal_items",
        scheduleTable: "nutrition_plan_week_schedule",
        parentCol: "template_id",
      } as const;
  const confirm = useConfirm();
  const navigate = useNavigate();
  const desktop = useDesktopWeb();
  const { user } = useAuth();
  // Mali prag pomeranja pre nego sto se drag aktivira - obican tap na hendl (ili
  // slucajan dodir tokom skrola) ne sme da okine drag. TouchSensor uz delay+tolerance
  // je dopuna za touch uredjaje - razdvaja skrol/tap liste od namernog prevlacenja,
  // dok CSS (touch-action/webkit-touch-callout na hendlu) sprecava iOS da dugi
  // pritisak protumaci kao pokusaj selekcije teksta (native "Copy/Look Up" meni).
  const foodItemDndSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
  );
  const [templateName, setTemplateName] = useState("");
  const [ciljKcal, setCiljKcal] = useState<number | null>(null);
  const [days, setDays] = useState<Day[]>([]);
  const [mealsByDay, setMealsByDay] = useState<Record<string, Meal[]>>({});
  const [itemsByMeal, setItemsByMeal] = useState<Record<string, MealItem[]>>({});
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Add day
  const [addDayOpen, setAddDayOpen] = useState(false);
  const [newDayName, setNewDayName] = useState("");

  // Add meal
  const [addMealForDayId, setAddMealForDayId] = useState<string | null>(null);
  const [newMealName, setNewMealName] = useState("");
  const [newMealTime, setNewMealTime] = useState("");

  // Food picker
  const [pickerMealId, setPickerMealId] = useState<string | null>(null);
  const [foods, setFoods] = useState<Food[]>([]);
  const [foodQuery, setFoodQuery] = useState("");
  const [pickedFood, setPickedFood] = useState<Food | null>(null);
  const [pickedGrams, setPickedGrams] = useState("100");
  // Racunar: unos brojem komada, ima smisla samo kad namirnica ima tezinu komada.
  const [pickedNaKomad, setPickedNaKomad] = useState(false);
  const [foodsLoading, setFoodsLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [filterVegan, setFilterVegan] = useState(false);
  const [filterGlutenFree, setFilterGlutenFree] = useState(false);
  const [filterPosno, setFilterPosno] = useState(false);

  // Predlog namirnice - kad pretraga ne nadje nista, trener moze da doda svoju
  // (za_trenera: true, is_global: false - postaje globalna tek kad admin odobri).
  const [addFoodOpen, setAddFoodOpen] = useState(false);
  const [savingNewFood, setSavingNewFood] = useState(false);
  const [newFoodName, setNewFoodName] = useState("");
  const [newFoodCategory, setNewFoodCategory] = useState("");
  const [newFoodKcal, setNewFoodKcal] = useState("");
  const [newFoodProtein, setNewFoodProtein] = useState("");
  const [newFoodCarbs, setNewFoodCarbs] = useState("");
  const [newFoodFat, setNewFoodFat] = useState("");
  const [newFoodServingSize, setNewFoodServingSize] = useState("100");
  const [newFoodUnit, setNewFoodUnit] = useState("g");

  // Racunar: preimenovanje dana.
  const [renameDay, setRenameDay] = useState<Day | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renaming, setRenaming] = useState(false);

  // Racunar: izmena kolicine namirnice na komad (IzmenaKolicineView na iOS-u).
  const [editItem, setEditItem] = useState<MealItem | null>(null);
  const [editGrams, setEditGrams] = useState(0);
  const [editText, setEditText] = useState("");
  const [editNaKomad, setEditNaKomad] = useState(true);
  const [editSaving, setEditSaving] = useState(false);

  // Schedule
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [schedule, setSchedule] = useState<Schedule[]>(WEEKDAYS.map((_, i) => ({ weekday: i, day_id: null })));

  // Assign
  const [assignOpen, setAssignOpen] = useState(false);
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [notifying, setNotifying] = useState(false);

  const load = async () => {
    if (!parentId) return;
    setLoading(true);
    const [{ data: tpl }, { data: daysData }, { data: schedData }] = await Promise.all([
      supabase.from(cfg.parentTable).select("name, target_kcal").eq("id", parentId).maybeSingle(),
      supabase.from(cfg.daysTable).select("*").eq(cfg.parentCol, parentId).order("day_number"),
      supabase.from(cfg.scheduleTable).select("weekday, day_id").eq(cfg.parentCol, parentId),
    ]);
    setTemplateName((tpl as any)?.name ?? "Plan");
    setCiljKcal((tpl as any)?.target_kcal ?? null);
    const dList = (daysData as any) ?? [];
    setDays(dList);

    // Schedule merge
    const sched = WEEKDAYS.map((_, i) => {
      const f = (schedData as any)?.find((s: any) => s.weekday === i);
      return { weekday: i, day_id: f?.day_id ?? null };
    });
    setSchedule(sched);

    if (dList.length) {
      const dayIds = dList.map((d: any) => d.id);
      const { data: meals } = await supabase
        .from(cfg.mealsTable)
        .select("*")
        .in("day_id", dayIds)
        .order("meal_order");
      const mealsGrouped: Record<string, Meal[]> = {};
      (meals ?? []).forEach((m: any) => {
        mealsGrouped[m.day_id] = mealsGrouped[m.day_id] ?? [];
        mealsGrouped[m.day_id].push(m);
      });
      setMealsByDay(mealsGrouped);

      const mealIds = (meals ?? []).map((m: any) => m.id);
      if (mealIds.length) {
        const { data: items } = await supabase
          .from(cfg.itemsTable)
          .select("*, food_items(*)")
          .in("meal_id", mealIds)
          .order("item_order");
        const itemsGrouped: Record<string, MealItem[]> = {};
        (items ?? []).forEach((it: any) => {
          itemsGrouped[it.meal_id] = itemsGrouped[it.meal_id] ?? [];
          itemsGrouped[it.meal_id].push(it);
        });
        setItemsByMeal(itemsGrouped);
      }

      if (!openDay) setOpenDay(dList[0].id);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [parentId]);

  const loadFoods = async () => {
    setFoodsLoading(true);
    let q = supabase
      .from("food_items")
      .select(KOLONE_NAMIRNICE)
      .eq("za_trenera", true);
    // Licne namirnice drugih trenera ne idu na spisak (isti filter kao iOS).
    if (desktop && user?.id) q = q.or(`is_global.eq.true,created_by.eq.${user.id}`);
    const { data, error } = await q.order("name");
    setFoodsLoading(false);
    if (error) { toast.error(porukaGreske(error)); return; }
    setFoods((data as any) ?? []);
  };

  // Kategorije izvučene iz učitanih namirnica
  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    foods.forEach((f) => { if (f.category) set.add(f.category); });
    return Array.from(set).sort();
  }, [foods]);

  const handleAddDay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) return openLock();
    if (!parentId) return;
    const nextNum = (days[days.length - 1]?.day_number ?? 0) + 1;
    const { error } = await supabase.from(cfg.daysTable).insert({
      [cfg.parentCol]: parentId,
      day_number: nextNum,
      name: newDayName || `Dan ${nextNum}`,
    } as any);
    if (error) { toast.error(porukaGreske(error)); return; }
    setAddDayOpen(false); setNewDayName("");
    toast.success("Dan dodat");
    load();
  };

  // Brisanje celog SABLONA (samo template mod). CASCADE brise dane, obroke,
  // stavke i raspored; assigned_nutrition_plans.source_template_id -> SET NULL,
  // pa vezbaci kojima je plan dodeljen zadrzavaju svoju kopiju.
  const handleDeletePlan = async () => {
    if (locked) return openLock(OBLASTI.ishrana);
    if (mode !== "template" || !parentId) return;
    if (!(await confirm({
      title: "Obrisati plan ishrane?",
      description: "Plan će biti trajno obrisan. Vežbači kojima je dodeljen zadržavaju svoju kopiju.",
      confirmLabel: "Obriši plan",
      destructive: true,
    }))) return;
    // .select(): red koji RLS odbije ne vraca gresku, pa bismo lagali da je obrisan.
    const { data, error } = await supabase.from("nutrition_plan_templates").delete().eq("id", parentId).select("id");
    if (error) { toast.error(porukaGreske(error)); return; }
    if (!data?.length) { toast.error("Plan nije obrisan"); return; }
    toast.success("Plan ishrane obrisan");
    navigate("/trener/ishrana");
  };

  const handleDeleteDay = async (dayId: string) => {
    if (locked) return openLock();
    const imeDana = days.find((d) => d.id === dayId)?.name;
    if (!(await confirm({
      title: "Obrisati dan?",
      description: desktop && imeDana ? `${imeDana} i svi njegovi obroci nestaju iz plana.` : "Dan i svi obroci biće obrisani.",
      confirmLabel: desktop ? "Obriši dan" : undefined,
      destructive: true,
    }))) return;
    const { error } = await supabase.from(cfg.daysTable).delete().eq("id", dayId);
    if (error) { toast.error(porukaGreske(error)); return; }
    load();
  };

  const openRenameDay = (d: Day) => {
    if (locked) return openLock();
    setRenameValue(d.name);
    setRenameDay(d);
  };

  const saveRenameDay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) return openLock();
    if (!renameDay || renaming) return;
    const ime = renameValue.trim();
    if (!ime) { toast.error("Naziv je obavezan"); return; }
    const { id, name: staro } = renameDay;
    setRenaming(true);
    setDays((prev) => prev.map((d) => (d.id === id ? { ...d, name: ime } : d)));
    const { error } = await supabase.from(cfg.daysTable).update({ name: ime } as any).eq("id", id);
    setRenaming(false);
    if (error) {
      setDays((prev) => prev.map((d) => (d.id === id ? { ...d, name: staro } : d)));
      toast.error(porukaGreske(error));
      return;
    }
    setRenameDay(null);
  };

  const handleAddMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) return openLock();
    if (!addMealForDayId) return;
    const currMeals = mealsByDay[addMealForDayId] ?? [];
    const { error } = await supabase.from(cfg.mealsTable).insert({
      day_id: addMealForDayId,
      meal_order: currMeals.length + 1,
      name: newMealName || "Obrok",
      time_hint: newMealTime || null,
    } as any);
    if (error) { toast.error(porukaGreske(error)); return; }
    setAddMealForDayId(null); setNewMealName(""); setNewMealTime("");
    load();
  };

  const handleDeleteMeal = async (mealId: string) => {
    if (locked) return openLock();
    const imeObroka = Object.values(mealsByDay).flat().find((m) => m.id === mealId)?.name;
    if (!(await confirm({
      title: "Obrisati obrok?",
      description: desktop && imeObroka ? `${imeObroka} i sve namirnice u njemu.` : undefined,
      confirmLabel: desktop ? "Obriši obrok" : undefined,
      destructive: true,
    }))) return;
    const { error } = await supabase.from(cfg.mealsTable).delete().eq("id", mealId);
    if (error) toast.error(porukaGreske(error));
    load();
  };

  const openFoodPicker = async (mealId: string) => {
    if (locked) return openLock();
    setPickerMealId(mealId);
    setPickedFood(null);
    setPickedGrams("100");
    setPickedNaKomad(false);
    setFoodQuery("");
    setActiveCategory(null);
    setFilterVegan(false);
    setFilterGlutenFree(false);
    setFilterPosno(false);
    if (foods.length === 0) await loadFoods();
  };

  const selectFood = (f: Food) => {
    setPickedFood(f);
    // Namirnica na komad krece od jednog komada, ostale od svoje porcije.
    const komad = desktop ? tezinaKomada(f.unit, f.grams_per_unit) : null;
    setPickedNaKomad(komad != null);
    setPickedGrams(komad != null ? gramiTekst(komad) : String(f.serving_size_g ?? 100));
  };

  const komadIzabrane = desktop && pickedFood ? tezinaKomada(pickedFood.unit, pickedFood.grams_per_unit) : null;

  const promeniNacinUnosa = (komadi: boolean) => {
    setPickedNaKomad(komadi);
    if (komadi && komadIzabrane != null) {
      setPickedGrams(gramiTekst(poravnajNaKomad(parseFloat(pickedGrams) || 0, komadIzabrane)));
    }
  };

  // Kolicina koja ne pada na pola komada otvara se u gramima, da se ne promeni sama.
  const openEditItem = (it: MealItem) => {
    if (locked) return openLock();
    const komad = tezinaKomada(it.food_items?.unit, it.food_items?.grams_per_unit);
    setEditItem(it);
    setEditGrams(it.grams);
    setEditText(gramiTekst(it.grams));
    setEditNaKomad(brojKomada(it.grams, komad) != null);
  };

  const saveEditItem = async () => {
    if (locked) return openLock();
    if (!editItem || editSaving || !(editGrams > 0)) return;
    setEditSaving(true);
    const { error } = await supabase
      .from(cfg.itemsTable)
      .update({ grams: Math.round(editGrams * 100) / 100 } as any)
      .eq("id", editItem.id);
    setEditSaving(false);
    if (error) { toast.error(porukaGreske(error)); return; }
    setEditItem(null);
    load();
  };

  const removeEditItem = async () => {
    if (locked) return openLock();
    if (!editItem || editSaving) return;
    setEditSaving(true);
    const { error } = await supabase.from(cfg.itemsTable).delete().eq("id", editItem.id);
    setEditSaving(false);
    if (error) { toast.error(porukaGreske(error)); return; }
    setEditItem(null);
    load();
  };

  const openAddFood = () => {
    if (locked) return openLock();
    setNewFoodName(foodQuery.trim());
    setNewFoodCategory(activeCategory ?? availableCategories[0] ?? "");
    setNewFoodKcal("");
    setNewFoodProtein("");
    setNewFoodCarbs("");
    setNewFoodFat("");
    setNewFoodServingSize("100");
    setNewFoodUnit("g");
    setAddFoodOpen(true);
  };

  const saveNewFood = async () => {
    if (locked) return openLock();
    const name = newFoodName.trim();
    if (!name) { toast.error("Naziv je obavezan"); return; }
    if (!newFoodCategory) { toast.error("Izaberi kategoriju"); return; }
    const kcal = parseFloat(newFoodKcal);
    if (!Number.isFinite(kcal) || kcal < 0) { toast.error("Unesi ispravan broj kalorija"); return; }

    const jedinica = newFoodUnit.trim() || "g";
    const porcija = parseFloat(newFoodServingSize) || 100;
    if (desktop && jedinica === "kom" && !(parseFloat(newFoodServingSize) > 1)) {
      toast.error("Unesi težinu jednog komada u gramima.");
      return;
    }

    const { data: { user: autor } } = await supabase.auth.getUser();
    if (!autor) { toast.error("Niste prijavljeni"); return; }

    setSavingNewFood(true);
    const { data, error } = await supabase
      .from("food_items")
      .insert({
        name,
        category: newFoodCategory,
        kcal_per_100g: kcal,
        protein_per_100g: parseFloat(newFoodProtein) || 0,
        carbs_per_100g: parseFloat(newFoodCarbs) || 0,
        fat_per_100g: parseFloat(newFoodFat) || 0,
        serving_size_g: porcija,
        unit: jedinica,
        // Tezina komada ide u grams_per_unit; za grame i mililitre kolona ostaje 1.
        ...(desktop ? { grams_per_unit: jedinica === "kom" ? porcija : 1 } : {}),
        created_by: autor.id,
        is_global: false,
        za_trenera: true,
      } as any)
      .select(KOLONE_NAMIRNICE)
      .single();

    // Ime je jedinstveno u celoj bazi, a deo namirnica se ne vidi na trenerovom spisku.
    // Ako takva vec postoji, bira se ona umesto poruke bez izlaza (kao iOS).
    if (desktop && error?.code === "23505") {
      const { data: ista } = await supabase
        .from("food_items")
        .select(KOLONE_NAMIRNICE)
        .eq("name", name)
        .limit(1)
        .maybeSingle();
      setSavingNewFood(false);
      if (!ista) {
        toast.error("Namirnica sa tim imenom već postoji. Dodaj nešto uz ime, na primer marku ili način pripreme.");
        return;
      }
      const postojeca = ista as unknown as Food;
      setFoods((prev) => (prev.some((f) => f.id === postojeca.id) ? prev : [...prev, postojeca]));
      setAddFoodOpen(false);
      selectFood(postojeca);
      return;
    }

    setSavingNewFood(false);
    if (error || !data) { toast.error(porukaGreske(error)); return; }

    const created = data as unknown as Food;
    setFoods((prev) => [...prev, created]);
    setAddFoodOpen(false);
    selectFood(created);
  };

  const addFoodToMeal = async () => {
    if (locked) return openLock();
    if (!pickerMealId || !pickedFood) return;
    const grams = parseFloat(pickedGrams);
    if (!grams || grams <= 0) { toast.error("Unesi gramažu"); return; }
    const curr = itemsByMeal[pickerMealId] ?? [];
    const { error } = await supabase.from(cfg.itemsTable).insert({
      meal_id: pickerMealId,
      food_id: pickedFood.id,
      grams,
      item_order: curr.length + 1,
    } as any);
    if (error) { toast.error(porukaGreske(error)); return; }
    setPickerMealId(null);
    load();
  };

  const removeItem = async (itemId: string) => {
    if (locked) return openLock();
    const { error } = await supabase.from(cfg.itemsTable).delete().eq("id", itemId);
    if (error) toast.error(porukaGreske(error));
    load();
  };

  // Rucni redosled namirnica u obroku (drag-and-drop): optimisticki azuriraj
  // lokalni state (item_order polje takodje), pa batch-update item_order za SVE
  // pogodjene redove u tom obroku. Neuspeh -> reload iz baze (revert).
  const onFoodItemDragEnd = (mealId: string) => async (event: DragEndEvent) => {
    if (locked) return openLock();
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const current = itemsByMeal[mealId] ?? [];
    const oldIndex = current.findIndex((it) => it.id === active.id);
    const newIndex = current.findIndex((it) => it.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(current, oldIndex, newIndex).map((it, i) => ({ ...it, item_order: i + 1 }));
    setItemsByMeal((prev) => ({ ...prev, [mealId]: reordered }));
    const results = await Promise.all(
      reordered.map((it) => supabase.from(cfg.itemsTable).update({ item_order: it.item_order } as any).eq("id", it.id)),
    );
    const failed = results.find((r) => r.error);
    if (failed?.error) {
      toast.error(porukaGreske(failed.error));
      load();
    }
  };

  const updateItemGrams = async (itemId: string, grams: number) => {
    if (locked) return openLock();
    const { error } = await supabase.from(cfg.itemsTable).update({ grams } as any).eq("id", itemId);
    if (error) toast.error(porukaGreske(error));
    load();
  };

  const dayTotals = (dayId: string) => {
    const meals = mealsByDay[dayId] ?? [];
    let kcal = 0, p = 0, c = 0, fat = 0;
    meals.forEach((m) => {
      (itemsByMeal[m.id] ?? []).forEach((it) => {
        const x = macros(it);
        kcal += x.kcal; p += x.p; c += x.c; fat += x.fat;
      });
    });
    return { kcal: Math.round(kcal), p: Math.round(p), c: Math.round(c), fat: Math.round(fat) };
  };

  const filteredFoods = useMemo(() => {
    const q = foodQuery.trim().toLowerCase();
    return foods.filter((f) => {
      if (activeCategory && f.category !== activeCategory) return false;
      if (filterVegan && !f.is_vegan) return false;
      if (filterGlutenFree && !f.is_gluten_free) return false;
      if (filterPosno && !f.is_posno) return false;
      if (q && desktop) return pogadja(f.name, q) || pogadja(f.category ?? "", q);
      if (q && !f.name.toLowerCase().includes(q) && !(f.category ?? "").toLowerCase().includes(q)) return false;
      return true;
    });
  }, [foods, foodQuery, activeCategory, filterVegan, filterGlutenFree, filterPosno, desktop]);

  const setScheduleDay = async (weekday: number, dayId: string | null) => {
    if (locked) return openLock();
    if (!parentId) return;
    setSchedule((prev) => prev.map((s) => s.weekday === weekday ? { ...s, day_id: dayId } : s));
    // Upsert
    const { data: existing } = await supabase
      .from(cfg.scheduleTable)
      .select("id")
      .eq(cfg.parentCol, parentId)
      .eq("weekday", weekday)
      .maybeSingle();
    if (existing) {
      await supabase.from(cfg.scheduleTable).update({ day_id: dayId } as any).eq("id", (existing as any).id);
    } else {
      await supabase.from(cfg.scheduleTable).insert({ [cfg.parentCol]: parentId, weekday, day_id: dayId } as any);
    }
  };

  const openAssign = async () => {
    if (locked) return openLock();
    setAssignOpen(true);
    // Racunar: DodelaVezbacu sama ucitava spisak.
    if (desktop) return;
    if (athletes.length === 0) {
      const { data, error } = await supabase.rpc("get_my_athletes" as any);
      if (error) {
        console.error("get_my_athletes error:", error);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data: ath } = await supabase
          .from("athletes")
          .select("id")
          .eq("trainer_id", user.id);
        const ids = (ath ?? []).map((a: any) => a.id);
        if (ids.length) {
          const { data: profs } = await supabase
            .from("profiles")
            .select("id, full_name")
            .in("id", ids);
          const pMap = new Map((profs ?? []).map((p: any) => [p.id, p]));
          setAthletes(ids.map((id) => {
            const p = pMap.get(id) as any;
            return { id, full_name: p?.full_name ?? null, email: "" };
          }));
        }
        return;
      }
      const rows = (data ?? []) as Array<{ id: string; full_name: string | null; email: string | null }>;
      setAthletes(rows.map((r) => ({
        id: r.id,
        full_name: r.full_name,
        email: r.email ?? "",
      })));
    }
  };

  const handleAssign = async (targetAthleteId: string) => {
    if (locked) return openLock();
    if (!parentId) return;
    setAssigning(targetAthleteId);
    const { error } = await supabase.rpc("assign_nutrition_plan_to_athlete", {
      p_template_id: parentId,
      p_athlete_id: targetAthleteId,
    });
    setAssigning(null);
    if (error) { toast.error(porukaGreske(error)); return; }
    toast.success("Plan ishrane dodeljen");
    setAssignOpen(false);
  };

  // Custom plan ishrane se kreira tiho; trener eksplicitno obavesti vezbaca kad
  // zavrsi. RPC vraca false ako je vec poslata notifikacija za ovaj plan.
  const notifyAthlete = async () => {
    if (locked) return openLock();
    if (!parentId) return;
    setNotifying(true);
    const { data, error } = await supabase.rpc("notify_athlete_about_nutrition", {
      p_assigned_plan_id: parentId,
    } as any);
    setNotifying(false);
    if (error) { toast.error(porukaGreske(error)); return; }
    if (data === true) toast.success("Plan poslat vežbaču");
    else toast(desktop ? "Izmene su sačuvane. Plan je već poslat vežbaču." : "Plan je već poslat");
  };

  // Racunar: dan u desnoj koloni. Dok trener ne izabere drugi, to je prvi dan.
  const aktivniDan = days.find((d) => d.id === openDay) ?? days[0];

  // Sadrzaj jednog dana (obroci, namirnice, dodavanje obroka, brisanje dana). Isti je
  // na telefonu (harmonika ispod zaglavlja dana) i na racunaru (desna kolona).
  const renderDayBody = (d: Day, meals: Meal[]) => (
    <div {...zona} className="border-t border-hairline px-4 py-3 space-y-3 bg-surface-2/50">
      {meals.length === 0 && (
        <p className="text-xs text-muted-foreground text-center py-3">Nema obroka u ovom danu</p>
      )}
      {meals.map((m) => {
        const items = itemsByMeal[m.id] ?? [];
        let mKcal = 0, mP = 0;
        items.forEach((it) => { const x = macros(it); mKcal += x.kcal; mP += x.p; });
        return (
          <div key={m.id} className="bg-surface rounded-lg p-3 space-y-2">
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">
                  {m.name} {m.time_hint && <span className="text-muted-foreground font-normal">· {m.time_hint}</span>}
                </div>
                <div className="text-[11px] text-muted-foreground">{Math.round(mKcal)} kcal · P{Math.round(mP)}g</div>
              </div>
              <button
                onClick={() => handleDeleteMeal(m.id)}
                aria-label={`Obriši obrok: ${m.name}`}
                title="Obriši obrok"
                className="h-7 w-7 rounded-md hover:bg-destructive-soft flex items-center justify-center transition"
              >
                <Trash2 className="h-3.5 w-3.5 text-destructive" />
              </button>
            </div>

            <DndContext
              sensors={foodItemDndSensors}
              collisionDetection={closestCenter}
              onDragEnd={onFoodItemDragEnd(m.id)}
            >
            <SortableContext items={items.map((it) => it.id)} strategy={verticalListSortingStrategy}>
            {items.map((it) => {
              const x = macros(it);
              return (
                <SortableFoodItemRow key={it.id} id={it.id}>
                  {({ setActivatorNodeRef, attributes, listeners }) => (
                <div className="flex items-center gap-2 py-1.5 border-t border-hairline first:border-t-0">
                  <button
                    ref={setActivatorNodeRef}
                    {...attributes}
                    {...listeners}
                    type="button"
                    aria-label="Promeni redosled namirnice"
                    style={{ WebkitTouchCallout: "none" }}
                    className="shrink-0 h-6 w-5 flex items-center justify-center text-muted-foreground/40 touch-none select-none cursor-grab active:cursor-grabbing"
                  >
                    <GripVertical className="h-3.5 w-3.5" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold truncate">{it.food_items?.name ?? "-"}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {x.kcal} kcal · P{x.p} U{x.c} M{x.fat}
                    </div>
                  </div>
                  {desktop && tezinaKomada(it.food_items?.unit, it.food_items?.grams_per_unit) != null ? (
                    // Namirnica na komad dobija svoj prozor sa brojem komada.
                    <button
                      type="button"
                      onClick={() => openEditItem(it)}
                      title="Izmeni količinu"
                      className="h-7 w-[104px] shrink-0 rounded-md bg-surface-2 text-xs font-semibold tnum transition hover:bg-surface-3"
                    >
                      {kolicinaTekst(it.grams, tezinaKomada(it.food_items?.unit, it.food_items?.grams_per_unit))}
                    </button>
                  ) : (
                    <>
                      <Input
                        type="number"
                        defaultValue={it.grams}
                        onBlur={(e) => {
                          const v = parseFloat(e.target.value);
                          if (v && v !== it.grams) updateItemGrams(it.id, v);
                        }}
                        className={cn("h-7 text-xs text-right", desktop ? "w-20" : "w-16")}
                      />
                      <span className="text-[10px] text-muted-foreground w-3">g</span>
                    </>
                  )}
                  <button
                    onClick={() => removeItem(it.id)}
                    aria-label="Ukloni namirnicu"
                    title="Ukloni namirnicu"
                    className="h-6 w-6 rounded-md hover:bg-destructive-soft flex items-center justify-center"
                  >
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </button>
                </div>
                  )}
                </SortableFoodItemRow>
              );
            })}
            </SortableContext>
            </DndContext>

            <button
              onClick={() => openFoodPicker(m.id)}
              className="w-full py-2 rounded-md border border-dashed border-hairline text-xs text-muted-foreground hover:border-primary hover:text-primary transition flex items-center justify-center gap-1"
            >
              <LockMark /><Plus className="h-3 w-3" /> Dodaj namirnicu
            </button>
          </div>
        );
      })}

      <button
        onClick={() => setAddMealForDayId(d.id)}
        className="w-full py-2.5 rounded-lg border-2 border-dashed border-hairline text-sm text-muted-foreground hover:border-primary hover:text-primary transition flex items-center justify-center gap-1.5"
      >
        <LockMark /><Plus className="h-4 w-4" /> Dodaj obrok
      </button>

      <button
        onClick={() => handleDeleteDay(d.id)}
        className="w-full text-xs text-destructive py-2"
      >
        Obriši dan
      </button>
    </div>
  );

  return (
    <PhoneShell
      back={mode === "assigned" && athleteId ? `/trener/vezbaci/${athleteId}` : "/trener/ishrana"}
      eyebrow={mode === "assigned" ? templateName : "Plan ishrane"}
      title={mode === "assigned" ? "Izmeni plan ishrane" : templateName}
      desktopWidth="wide"
      // Racunar: glavna akcija u zaglavlju, u visini naslova. Telefon je ima kao
      // traku prilepljenu za dno (vidi nize), koja je na sirokom ekranu plutala.
      action={
        desktop && mode === "template" ? (
          <>
            <Button
              variant="ghost"
              onClick={handleDeletePlan}
              className="h-10 rounded-full px-3.5 text-destructive hover:bg-destructive-soft hover:text-destructive"
            >
              <LockMark className="mr-1.5" />
              <Trash2 className="h-4 w-4 mr-1.5" />
              Obriši
            </Button>
            {days.length > 0 && (
              <Button onClick={openAssign} className="h-10 rounded-full px-4 shadow-brand">
                <LockMark className="mr-1.5" />
                <UserPlus className="h-4 w-4 mr-1.5" />
                Dodeli vežbaču
              </Button>
            )}
          </>
        ) : desktop && days.length > 0 ? (
            <Button
              onClick={notifyAthlete}
              disabled={notifying}
              className="h-10 rounded-full px-4 bg-gradient-brand text-white shadow-brand"
            >
              {notifying ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Send className="h-4 w-4 mr-1.5" />}
              <LockMark className="mr-1.5" />
              Pošalji vežbaču
            </Button>
        ) : undefined
      }
    >
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : days.length === 0 ? (
        <div className="text-center py-12">
          <div className="h-14 w-14 mx-auto rounded-2xl bg-gradient-brand-soft flex items-center justify-center mb-3">
            <Apple className="h-6 w-6 text-primary" strokeWidth={2} />
          </div>
          <h3 className="font-display text-lg font-bold mb-1">Dodaj prvi dan</h3>
          <p className="text-sm text-muted-foreground mb-4 px-8">
            Plan ima dane (Dan 1, Dan 2…). U nedeljnom rasporedu biraš koji dan ide kog dana.
          </p>
          <Button onClick={guard(() => setAddDayOpen(true))}>
            <LockMark className="mr-1.5" /><Plus className="h-4 w-4 mr-1.5" /> Novi dan
          </Button>
        </div>
      ) : desktop ? (
        // Racunar: dve kolone kao editor programa - levo nedeljni raspored i dani,
        // desno izabrani dan sa obrocima. Harmonika preko cele sirine je bila izduzena.
        <div className="grid grid-cols-[288px_minmax(0,1fr)] items-start gap-6">
          <div className="sticky top-24 space-y-2">
            <button
              onClick={guard(() => setScheduleOpen(true))}
              className="flex w-full items-center gap-3 rounded-2xl border border-hairline bg-surface p-3 text-left transition hover:bg-surface-2"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-brand-soft">
                <CalendarDays className="h-4 w-4 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-semibold">Nedeljni raspored</div>
                <div className="text-xs text-muted-foreground tnum">
                  {schedule.filter((s) => s.day_id).length}/7 dana podešeno
                </div>
              </div>
            </button>

            <div className="px-1 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Dani
            </div>
            {days.map((d) => {
              const tot = dayTotals(d.id);
              const brojObroka = (mealsByDay[d.id] ?? []).length;
              const aktivan = aktivniDan?.id === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => setOpenDay(d.id)}
                  aria-current={aktivan || undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition",
                    aktivan ? "border-primary/25 bg-primary-soft shadow-sm" : "border-hairline bg-surface hover:bg-surface-2",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
                      aktivan ? "bg-gradient-brand text-primary-foreground" : "bg-surface-2 text-muted-foreground",
                    )}
                  >
                    {d.day_number}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-semibold">{d.name}</div>
                    <div className="text-xs text-muted-foreground tnum">
                      {tot.kcal} kcal · {brojObroka} {brojObroka === 1 ? "obrok" : "obroka"}
                    </div>
                  </div>
                </button>
              );
            })}
            <button
              onClick={guard(() => setAddDayOpen(true))}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-hairline py-2.5 text-sm font-semibold text-muted-foreground transition hover:border-primary hover:text-primary"
            >
              <LockMark /><Plus className="h-4 w-4" /> Dodaj dan
            </button>
            {mode === "assigned" && (
              <p className="px-1 pt-2 text-[12px] text-muted-foreground">
                Vežbač vidi plan tek kada ga pošaljete. Kada završite, pošaljite ga.
              </p>
            )}
          </div>

          {aktivniDan && (() => {
            const tot = dayTotals(aktivniDan.id);
            const chip = "inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold tnum";
            return (
              <div className="card-premium overflow-hidden">
                <div className="flex flex-wrap items-center gap-3 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Dan {aktivniDan.day_number}
                    </div>
                    <div className="flex min-w-0 items-center gap-1.5">
                      <h2 className="truncate font-display text-[22px] font-bold tracking-tight">{aktivniDan.name}</h2>
                      <button
                        type="button"
                        onClick={() => openRenameDay(aktivniDan)}
                        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold text-muted-foreground transition hover:bg-surface-2 hover:text-foreground"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <LockMark />
                        Preimenuj dan
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={cn(chip, "bg-primary-soft text-primary")}>{tot.kcal} kcal</span>
                    {ciljKcal != null && ciljKcal > 0 && (
                      <span className={cn(chip, "bg-surface-2 text-muted-foreground")}>cilj {ciljKcal}</span>
                    )}
                    <span className={cn(chip, "bg-surface-2 text-muted-foreground")}>P {tot.p} g</span>
                    <span className={cn(chip, "bg-surface-2 text-muted-foreground")}>U {tot.c} g</span>
                    <span className={cn(chip, "bg-surface-2 text-muted-foreground")}>M {tot.fat} g</span>
                  </div>
                </div>
                {renderDayBody(aktivniDan, mealsByDay[aktivniDan.id] ?? [])}
              </div>
            );
          })()}
        </div>
      ) : (
        <div className="space-y-3 pb-32">
          {/* Week schedule button */}
          <button
            onClick={guard(() => setScheduleOpen(true))}
            className="w-full card-premium-hover p-4 flex items-center gap-3"
          >
            <div className="h-10 w-10 rounded-xl bg-gradient-brand-soft flex items-center justify-center shrink-0">
              <CalendarDays className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 text-left">
              <div className="font-semibold text-sm">Nedeljni raspored</div>
              <div className="text-[11px] text-muted-foreground">
                {schedule.filter((s) => s.day_id).length}/7 dana podešeno
              </div>
            </div>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>

          {days.map((d) => {
            const meals = mealsByDay[d.id] ?? [];
            const isOpen = openDay === d.id;
            const tot = dayTotals(d.id);
            return (
              <div key={d.id} className="card-premium overflow-hidden">
                <button
                  onClick={() => setOpenDay(isOpen ? null : d.id)}
                  className="w-full flex items-center gap-3 p-4 text-left"
                >
                  <div className="h-10 w-10 rounded-lg bg-gradient-brand text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
                    {d.day_number}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[15px] truncate">{d.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {tot.kcal} kcal · P{tot.p} U{tot.c} M{tot.fat} · {meals.length} {meals.length === 1 ? "obrok" : "obroka"}
                    </div>
                  </div>
                  {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                </button>

                {isOpen && renderDayBody(d, meals)}
              </div>
            );
          })}

          {/* Dodavanje dana i sa dna liste: plus gore je lako promasiti kad se
              lista dana produzi, a na desktopu je jos i dalje od pogleda. */}
          <button
            onClick={guard(() => setAddDayOpen(true))}
            className="w-full py-3 rounded-xl border-2 border-dashed border-hairline text-sm font-semibold text-muted-foreground hover:border-primary hover:text-primary transition flex items-center justify-center gap-1.5"
          >
            <LockMark /><Plus className="h-4 w-4" /> Dodaj dan
          </button>
        </div>
      )}

      {/* Brisanje celog sablona - samo template mod (dodeljeni plan se brise sa stranice vezbaca) */}
      {mode === "template" && !desktop && !loading && (
        <button
          onClick={handleDeletePlan}
          className={cn("w-full text-[13px] font-semibold text-destructive py-3 mt-2", days.length > 0 ? "mb-24" : "mb-6")}
        >
          Obriši plan ishrane
        </button>
      )}

      {/* Add Day - full-screen (Wolt-style) */}
      <FullScreenSheet open={addDayOpen} onClose={() => setAddDayOpen(false)} title="Novi dan">
        <form onSubmit={handleAddDay} className="flex flex-1 min-h-0 flex-col">
          <FullScreenSheetScroll className="pt-5 space-y-3">
            <div>
              <Label htmlFor="day-name">Naziv dana</Label>
              <Input
                id="day-name"
                value={newDayName}
                onChange={(e) => setNewDayName(e.target.value)}
                placeholder={`Dan ${(days[days.length - 1]?.day_number ?? 0) + 1} - Trening dan`}
                className="mt-1.5 h-14 text-base rounded-2xl"
                autoFocus
              />
            </div>
          </FullScreenSheetScroll>
          <FullScreenSheetFooter>
            <Button type="submit" className="w-full bg-gradient-brand text-white shadow-brand">Dodaj dan</Button>
          </FullScreenSheetFooter>
        </form>
      </FullScreenSheet>

      {/* Add Meal - full-screen (Wolt-style) */}
      <FullScreenSheet
        open={!!addMealForDayId}
        onClose={() => setAddMealForDayId(null)}
        title="Novi obrok"
      >
        <form onSubmit={handleAddMeal} className="flex flex-1 min-h-0 flex-col">
          <FullScreenSheetScroll className="pt-5 space-y-3">
            <div>
              <Label htmlFor="meal-name">Naziv obroka</Label>
              <Input id="meal-name" value={newMealName} onChange={(e) => setNewMealName(e.target.value)} placeholder="Doručak" className="mt-1.5 h-14 text-base rounded-2xl" autoFocus />
            </div>
            <div>
              <Label htmlFor="meal-time">Vreme (opciono)</Label>
              <Input id="meal-time" value={newMealTime} onChange={(e) => setNewMealTime(e.target.value)} placeholder="08:00" className="mt-1.5 h-14 text-base rounded-2xl" />
            </div>
          </FullScreenSheetScroll>
          <FullScreenSheetFooter>
            <Button type="submit" className="w-full bg-gradient-brand text-white shadow-brand">Dodaj obrok</Button>
          </FullScreenSheetFooter>
        </form>
      </FullScreenSheet>

      {/* Food Picker - full-screen (Wolt-style) */}
      <FullScreenSheet
        open={!!pickerMealId}
        onClose={() => setPickerMealId(null)}
        title={pickedFood ? "Količina" : "Izaberi namirnicu"}
        size="list"
      >
        {!pickedFood ? (
          <>
            <FullScreenSheetHeader>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  value={foodQuery}
                  onChange={(e) => setFoodQuery(e.target.value)}
                  placeholder="Pretraži namirnicu..."
                  className="pl-12 h-14 text-base rounded-2xl"
                />
              </div>

              {/* Dietary toggle filteri */}
              <div className="flex gap-1.5 flex-wrap">
                {[
                  { key: "vegan", label: desktop ? "Vegan" : "Veganski", active: filterVegan, set: setFilterVegan },
                  { key: "gf", label: "Bez glutena", active: filterGlutenFree, set: setFilterGlutenFree },
                  { key: "posno", label: "Posno", active: filterPosno, set: setFilterPosno },
                ].map((t) => (
                  <button
                    key={t.key}
                    onClick={() => t.set(!t.active)}
                    className={`pill px-3 py-1.5 text-[11px] ${
                      t.active
                        ? "bg-primary text-primary-foreground shadow-brand"
                        : "bg-surface-2 text-muted-foreground hover:bg-surface-3"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Kategorije - horizontal scroll */}
              {availableCategories.length > 0 && (
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4">
                  <button
                    onClick={() => setActiveCategory(null)}
                    className={`pill px-3 py-1.5 text-[11px] shrink-0 ${
                      activeCategory === null
                        ? "bg-foreground text-background"
                        : "bg-surface-2 text-muted-foreground hover:bg-surface-3"
                    }`}
                  >
                    Sve
                  </button>
                  {availableCategories.map((c) => (
                    <button
                      key={c}
                      onClick={() => setActiveCategory(c === activeCategory ? null : c)}
                      className={`pill px-3 py-1.5 text-[11px] shrink-0 ${
                        c === activeCategory
                          ? "bg-foreground text-background"
                          : "bg-surface-2 text-muted-foreground hover:bg-surface-3"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}

              <div className="text-[10px] text-muted-foreground">
                {filteredFoods.length} {filteredFoods.length === 1 ? "namirnica" : "namirnica"}
              </div>
            </FullScreenSheetHeader>

            <FullScreenSheetScroll>
              {desktop && foodsLoading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : filteredFoods.length === 0 ? (
                <div className="text-center py-8 space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Nema namirnica za odabrane filtere
                  </p>
                  <button
                    type="button"
                    onClick={openAddFood}
                    className="text-[13px] font-semibold text-primary hover:underline"
                  >
                    Nema je na listi? Dodaj je
                  </button>
                </div>
              ) : (
                filteredFoods.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => selectFood(f)}
                    className="w-full text-left py-4 flex items-center gap-4 border-b border-hairline active:bg-surface-2 transition"
                  >
                    <div className="h-12 w-12 rounded-xl bg-gradient-brand-soft flex items-center justify-center shrink-0">
                      <Apple className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-[15px] truncate">{f.name}</span>
                        {f.is_vegan && (
                          <span className="pill px-1.5 py-0 text-[9px] bg-success-soft text-success-soft-foreground">V</span>
                        )}
                        {f.is_gluten_free && (
                          <span className="pill px-1.5 py-0 text-[9px] bg-primary-soft text-primary-soft-foreground">GF</span>
                        )}
                        {f.is_posno && (
                          <span className="pill px-1.5 py-0 text-[9px] bg-warning-soft text-warning-soft-foreground">P</span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground truncate mt-0.5">
                        {f.category && <span>{f.category} · </span>}
                        {(() => {
                          // Uz namirnicu na komad stoje vrednosti jednog komada.
                          const k = desktop ? tezinaKomada(f.unit, f.grams_per_unit) : null;
                          if (k == null) return `${f.kcal_per_100g} kcal · P${f.protein_per_100g} U${f.carbs_per_100g} M${f.fat_per_100g} /100g`;
                          const v = (x: number) => Math.round((x * k) / 100);
                          return `1 kom ${cifra(k)} g · ${v(f.kcal_per_100g)} kcal · P${v(f.protein_per_100g)} U${v(f.carbs_per_100g)} M${v(f.fat_per_100g)}`;
                        })()}
                      </div>
                    </div>
                  </button>
                ))
              )}
              {/* Na iOS-u je dodavanje uvek na dnu spiska, ne samo kad nema rezultata. */}
              {desktop && !foodsLoading && filteredFoods.length > 0 && (
                <button
                  type="button"
                  onClick={openAddFood}
                  className="flex h-12 w-full items-center justify-center gap-1.5 text-[13px] font-semibold text-primary hover:underline"
                >
                  <Plus className="h-4 w-4" />
                  Nema je na listi? Dodaj je
                </button>
              )}
            </FullScreenSheetScroll>
          </>
        ) : (
          <FullScreenSheetScroll className="pt-5 space-y-4">
            <div className="bg-surface-2 rounded-2xl p-4">
              <div className="font-semibold text-[15px]">{pickedFood.name}</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {pickedFood.kcal_per_100g} kcal · P{pickedFood.protein_per_100g} U{pickedFood.carbs_per_100g} M{pickedFood.fat_per_100g} /100g
              </div>
            </div>

            {komadIzabrane != null && (
              <PrekidacJedinice naKomad={pickedNaKomad} onChange={promeniNacinUnosa} />
            )}

            {komadIzabrane != null && pickedNaKomad ? (
              <IzborKomada
                grami={parseFloat(pickedGrams) || komadIzabrane}
                komad={komadIzabrane}
                onChange={(g) => setPickedGrams(gramiTekst(g))}
              />
            ) : (
            <div>
              <Label htmlFor="grams">Količina (g)</Label>
              <Input
                id="grams"
                type="number"
                value={pickedGrams}
                onChange={(e) => setPickedGrams(e.target.value)}
                className="mt-1.5 h-14 text-base rounded-2xl"
                autoFocus
              />
              {/* Brzi gram preseti */}
              <div className="flex gap-1.5 mt-2 flex-wrap">
                {[50, 100, 150, 200].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setPickedGrams(String(g))}
                    className="pill px-2.5 py-1 text-[11px] bg-surface-2 hover:bg-surface-3 text-muted-foreground"
                  >
                    {g}g
                  </button>
                ))}
                {pickedFood.serving_size_g && (
                  <button
                    type="button"
                    onClick={() => setPickedGrams(String(pickedFood.serving_size_g))}
                    className="pill px-2.5 py-1 text-[11px] bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft/80"
                  >
                    1 porcija ({pickedFood.serving_size_g}g)
                  </button>
                )}
              </div>
            </div>
            )}

            {pickedGrams && parseFloat(pickedGrams) > 0 && (
              <div className="text-center text-sm bg-gradient-brand-soft rounded-2xl p-4">
                <div className="font-bold text-xl text-primary">
                  {Math.round(pickedFood.kcal_per_100g * parseFloat(pickedGrams) / 100)} kcal
                </div>
                <div className="text-[11px] text-muted-foreground">
                  P{Math.round(pickedFood.protein_per_100g * parseFloat(pickedGrams) / 10) / 10}g ·
                  U{Math.round(pickedFood.carbs_per_100g * parseFloat(pickedGrams) / 10) / 10}g ·
                  M{Math.round(pickedFood.fat_per_100g * parseFloat(pickedGrams) / 10) / 10}g
                </div>
              </div>
            )}
            <div className="flex gap-2 pt-1">
              <Button variant="outline" onClick={() => setPickedFood(null)} className="flex-1">Nazad</Button>
              <Button onClick={addFoodToMeal} className="min-w-0 flex-1">
                <span className="truncate">
                  {desktop
                    ? `Dodaj u ${Object.values(mealsByDay).flat().find((m) => m.id === pickerMealId)?.name ?? "obrok"}`
                    : "Dodaj"}
                </span>
              </Button>
            </div>
          </FullScreenSheetScroll>
        )}
      </FullScreenSheet>

      {/* Predlog namirnice */}
      <FullScreenSheet
        open={addFoodOpen}
        onClose={() => setAddFoodOpen(false)}
        title={desktop ? "Nova namirnica" : "Dodaj namirnicu"}
      >
        <FullScreenSheetScroll className="pt-5 space-y-4">
          <div>
            <Label htmlFor="new-food-name">Naziv</Label>
            <Input
              id="new-food-name"
              value={newFoodName}
              onChange={(e) => setNewFoodName(e.target.value)}
              className="mt-1.5 h-14 text-base rounded-2xl"
              autoFocus
            />
          </div>

          <div>
            <Label htmlFor="new-food-category">Kategorija</Label>
            <select
              id="new-food-category"
              value={newFoodCategory}
              onChange={(e) => setNewFoodCategory(e.target.value)}
              className="mt-1.5 w-full h-14 text-base rounded-2xl border border-hairline bg-surface px-4"
            >
              <option value="">Izaberi kategoriju</option>
              {(desktop && availableCategories.length === 0 ? KATEGORIJE_NAMIRNICA : availableCategories).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="new-food-kcal">Kalorije /100g</Label>
              <Input
                id="new-food-kcal"
                type="number"
                inputMode="decimal"
                value={newFoodKcal}
                onChange={(e) => setNewFoodKcal(e.target.value)}
                className="mt-1.5 h-14 text-base rounded-2xl"
              />
            </div>
            <div>
              <Label htmlFor="new-food-protein">Protein /100g</Label>
              <Input
                id="new-food-protein"
                type="number"
                inputMode="decimal"
                value={newFoodProtein}
                onChange={(e) => setNewFoodProtein(e.target.value)}
                className="mt-1.5 h-14 text-base rounded-2xl"
              />
            </div>
            <div>
              <Label htmlFor="new-food-carbs">{desktop ? "Ugljeni hidr. /100g" : "Ugljeni hidrati /100g"}</Label>
              <Input
                id="new-food-carbs"
                type="number"
                inputMode="decimal"
                value={newFoodCarbs}
                onChange={(e) => setNewFoodCarbs(e.target.value)}
                className="mt-1.5 h-14 text-base rounded-2xl"
              />
            </div>
            <div>
              <Label htmlFor="new-food-fat">Masti /100g</Label>
              <Input
                id="new-food-fat"
                type="number"
                inputMode="decimal"
                value={newFoodFat}
                onChange={(e) => setNewFoodFat(e.target.value)}
                className="mt-1.5 h-14 text-base rounded-2xl"
              />
            </div>
          </div>

          {desktop ? (
            <>
              <div>
                <Label>Kako se meri</Label>
                <div role="group" aria-label="Kako se meri" className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {JEDINICE.map((j) => (
                    <button
                      key={j.v}
                      type="button"
                      onClick={() => setNewFoodUnit(j.v)}
                      aria-pressed={newFoodUnit === j.v}
                      className={cn(
                        "h-10 rounded-full border text-[12.5px] font-semibold transition",
                        newFoodUnit === j.v
                          ? "border-primary/40 bg-primary/25 text-foreground"
                          : "border-hairline bg-surface text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {j.l}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                {/* Za namirnicu na komad porcija je tezina jednog komada. */}
                <Label htmlFor="new-food-serving">
                  {newFoodUnit === "kom" ? "Težina jednog komada (g)" : `Porcija (${newFoodUnit === "ml" ? "ml" : "g"})`}
                </Label>
                <Input
                  id="new-food-serving"
                  type="number"
                  inputMode="decimal"
                  value={newFoodServingSize}
                  onChange={(e) => setNewFoodServingSize(e.target.value)}
                  placeholder={newFoodUnit === "kom" ? "55" : "100"}
                  className="mt-1.5 h-14 text-base rounded-2xl"
                />
                {newFoodUnit === "kom" && (
                  <p className="mt-1.5 text-[11.5px] text-muted-foreground">
                    Vrednosti iznad su i dalje na 100 g. U planu se unosi broj komada, a aplikacija računa grame.
                  </p>
                )}
              </div>
            </>
          ) : (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="new-food-serving">Veličina porcije (g)</Label>
              <Input
                id="new-food-serving"
                type="number"
                inputMode="decimal"
                value={newFoodServingSize}
                onChange={(e) => setNewFoodServingSize(e.target.value)}
                className="mt-1.5 h-14 text-base rounded-2xl"
              />
            </div>
            <div>
              <Label htmlFor="new-food-unit">Jedinica</Label>
              <Input
                id="new-food-unit"
                value={newFoodUnit}
                onChange={(e) => setNewFoodUnit(e.target.value)}
                placeholder="g"
                className="mt-1.5 h-14 text-base rounded-2xl"
              />
            </div>
          </div>
          )}

          <p className="text-xs text-muted-foreground">
            {desktop
              ? "Vidiš je samo ti. Vežbač je vidi tek kad mu je staviš u plan."
              : "Namirnica će odmah biti dostupna samo tebi. Postaje globalna (vidljiva svim trenerima) tek kad je admin odobri."}
          </p>
        </FullScreenSheetScroll>
        <FullScreenSheetFooter>
          <Button onClick={saveNewFood} disabled={savingNewFood} className="w-full">
            {savingNewFood && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {desktop ? "Sačuvaj namirnicu" : "Dodaj namirnicu"}
          </Button>
        </FullScreenSheetFooter>
      </FullScreenSheet>

      {/* Preimenovanje dana */}
      <Dialog open={!!renameDay} onOpenChange={(o) => !o && setRenameDay(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Ime dana</DialogTitle></DialogHeader>
          <form onSubmit={saveRenameDay} className="space-y-4">
            <div>
              <Label htmlFor="rename-day">Ime</Label>
              <Input
                id="rename-day"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                className="mt-1.5 h-12 rounded-2xl"
                autoFocus
              />
            </div>
            <DialogFooter className="gap-2 sm:gap-2">
              <Button type="button" variant="outline" onClick={() => setRenameDay(null)}>Otkaži</Button>
              <Button type="submit" disabled={renaming || !renameValue.trim()}>
                {renaming && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Sačuvaj
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Izmena kolicine namirnice na komad */}
      <Dialog open={!!editItem} onOpenChange={(o) => !o && setEditItem(null)}>
        <DialogContent className="max-w-md">
          {editItem?.food_items && (() => {
            const f = editItem.food_items;
            const komad = tezinaKomada(f.unit, f.grams_per_unit) ?? 1;
            const deo = (x: number) => (x * editGrams) / 100;
            return (
              <>
                <DialogHeader>
                  <div className="flex items-start justify-between gap-3 pr-6">
                    <div className="min-w-0">
                      <DialogTitle className="text-left">{f.name}</DialogTitle>
                      <div className="mt-1 text-[11px] text-muted-foreground tnum">
                        P {cifra(deo(f.protein_per_100g))} g · U {cifra(deo(f.carbs_per_100g))} g · M {cifra(deo(f.fat_per_100g))} g
                      </div>
                    </div>
                    <div className="flex shrink-0 items-baseline gap-1">
                      <span className="fig text-gradient-brand text-[24px] leading-none">{Math.round(deo(f.kcal_per_100g))}</span>
                      <span className="text-[11px] text-muted-foreground">kcal</span>
                    </div>
                  </div>
                </DialogHeader>
                <div className="space-y-3.5">
                  <PrekidacJedinice
                    naKomad={editNaKomad}
                    onChange={(komadi) => {
                      setEditNaKomad(komadi);
                      if (komadi) setEditGrams(poravnajNaKomad(editGrams, komad));
                      else setEditText(gramiTekst(editGrams));
                    }}
                  />
                  {editNaKomad ? (
                    <IzborKomada grami={editGrams} komad={komad} onChange={setEditGrams} />
                  ) : (
                    <div className="relative">
                      <Input
                        type="number"
                        inputMode="decimal"
                        aria-label="Količina u gramima"
                        value={editText}
                        onChange={(e) => {
                          setEditText(e.target.value);
                          const g = parseFloat(e.target.value);
                          if (g > 0) setEditGrams(g);
                        }}
                        className="h-12 rounded-2xl pr-9 text-center text-[17px] font-semibold tnum"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[13px] text-muted-foreground">g</span>
                    </div>
                  )}
                  <Button onClick={saveEditItem} disabled={editSaving} className="h-11 w-full rounded-2xl bg-gradient-brand text-white shadow-brand">
                    {editSaving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}
                    <LockMark className="mr-1.5" />
                    Sačuvaj
                  </Button>
                  <button
                    type="button"
                    onClick={removeEditItem}
                    disabled={editSaving}
                    className="h-10 w-full text-[13px] font-semibold text-destructive disabled:opacity-50"
                  >
                    Ukloni namirnicu
                  </button>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Schedule */}
      <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Nedeljni raspored</DialogTitle></DialogHeader>
          <p className="text-xs text-muted-foreground -mt-2">Za svaki dan u nedelji izaberi koji dan plana se primenjuje.</p>
          <div className="space-y-2">
            {(desktop
              ? NEDELJA_OD_PONEDELJKA.map((w) => schedule.find((s) => s.weekday === w) ?? { weekday: w, day_id: null })
              : schedule
            ).map((s) => (
              <div key={s.weekday} className="flex items-center gap-2">
                <div className="w-12 text-sm font-semibold">{WEEKDAYS[s.weekday]}</div>
                <select
                  value={s.day_id ?? ""}
                  onChange={(e) => setScheduleDay(s.weekday, e.target.value || null)}
                  className="flex-1 h-9 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">{desktop ? "Bez plana" : "- bez plana -"}</option>
                  {days.map((d) => (
                    <option key={d.id} value={d.id}>Dan {d.day_number} · {d.name}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button onClick={() => setScheduleOpen(false)} className="w-full">Gotovo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Racunar: pretraga, izbor, pa potvrda, kao na telefonskoj aplikaciji. */}
      {mode === "template" && desktop && (
        <DodelaVezbacu
          open={assignOpen}
          onOpenChange={setAssignOpen}
          naslov={templateName}
          podnaslov="Dodeli plan ishrane"
          napomena="Plan zamenjuje vežbačev trenutni plan ishrane."
          onDodeli={handleAssign}
        />
      )}

      {/* Assign - samo u template modu (dodeljeni plan je vec dodeljen) */}
      {mode === "template" && !desktop && (
      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent className="max-w-md max-h-[80vh] flex flex-col">
          <DialogHeader><DialogTitle>Dodeli vežbaču</DialogTitle></DialogHeader>
          <div className="overflow-y-auto flex-1 space-y-1 -mx-1 px-1">
            {athletes.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                Nemaš još vežbača. Pošalji invite link.
              </p>
            ) : (
              athletes.map((a) => (
                <button
                  key={a.id}
                  onClick={() => handleAssign(a.id)}
                  disabled={assigning === a.id}
                  className="w-full text-left p-3 rounded-lg hover:bg-surface-2 flex items-center gap-3 transition disabled:opacity-50"
                >
                  <div className="h-10 w-10 rounded-full bg-gradient-athlete text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
                    {(a.full_name ?? a.email).slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{a.full_name ?? "Bez imena"}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{a.email}</div>
                  </div>
                  {assigning === a.id ? (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  ) : (
                    <Check className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
      )}

      {/* Sticky CTA - dodela samo u template modu */}
      {mode === "template" && days.length > 0 && !desktop && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] px-6 pb-6 pt-3 bg-gradient-to-t from-background via-background to-transparent">
          <Button onClick={openAssign} className="w-full shadow-brand">
            <LockMark className="mr-1.5" /><UserPlus className="h-4 w-4 mr-2" /> Dodeli vežbaču
          </Button>
        </div>
      )}

      {/* Sticky CTA - posalji vezbacu samo u assigned modu */}
      {mode === "assigned" && days.length > 0 && !desktop && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] px-6 pb-6 pt-3 bg-gradient-to-t from-background via-background to-transparent">
          <p className="text-[11px] text-muted-foreground text-center mb-2">
            Vežbač vidi plan tek kada ga pošaljete. Kada završite, pošaljite ga.
          </p>
          <Button
            onClick={notifyAthlete}
            disabled={notifying}
            className="w-full bg-gradient-brand text-white shadow-brand"
          >
            {notifying ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
            <LockMark className="mr-1.5" />Pošalji vežbaču
          </Button>
        </div>
      )}
    </PhoneShell>
  );
};

export default NutritionBuilder;
