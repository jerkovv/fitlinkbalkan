import { Outlet } from "react-router-dom";
import { isDashboardHost, useDesktopWeb } from "@/hooks/useDesktopWeb";
import { OtvoriAplikaciju } from "@/components/OtvoriAplikaciju";
import { TrainerWebShell } from "./TrainerWebShell";
import { DovrsiProfilKapija } from "./DovrsiProfilKapija";

// Parent route nad <TrainerLayout/> (koji ostaje potpuno nedirnut - isti
// soft-lock kao u appu). Jedini posao ovog sloja je hromiranje: na
// fitlink.rs/dashboard (širok ekran) oblaci Outlet u sidebar+topbar. Uzak
// fitlink.rs/dashboard vise ne pokazuje stari svetli izgled za telefon nego
// salje na aplikaciju. app.fitlink.rs (native i web) je i dalje no-op.
export const TrainerDesktopChrome = () => {
  const desktop = useDesktopWeb();
  if (!desktop) return isDashboardHost() ? <OtvoriAplikaciju /> : <Outlet />;
  // Pre dashboarda: trener bez slike i podataka o sebi prvo popunjava profil (kao na telefonu).
  return (
    <DovrsiProfilKapija>
      <TrainerWebShell>
        <Outlet />
      </TrainerWebShell>
    </DovrsiProfilKapija>
  );
};

export default TrainerDesktopChrome;
