import PDFKit; import AppKit
let a=CommandLine.arguments; let doc=PDFDocument(url:URL(fileURLWithPath:a[1]))!
print("strana",doc.pageCount)
for n in a[3...]{ let i=Int(n)!-1; let p=doc.page(at:i)!; let b=p.bounds(for:.mediaBox); let im=p.thumbnail(of:NSSize(width:1600,height:900),for:.mediaBox)
 let r=NSBitmapImageRep(data:im.tiffRepresentation!)!; try! r.representation(using:.jpeg,properties:[.compressionFactor:0.85])!.write(to:URL(fileURLWithPath:a[2]+"/pdf-\(n).jpg")); print(n,b.width,b.height,(p.string ?? "").count) }
