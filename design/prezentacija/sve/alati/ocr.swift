// Cita tekst sa slika (Apple Vision) i ispisuje JSON: {"fajl":[{"t":"tekst","b":[x0,y0,x1,y1]}]} u pikselima slike.
// swiftc -O ocr.swift -o <bin>; <bin> slika1 slika2 ...
import Foundation
import Vision
import AppKit
var izlaz:[String:[[String:Any]]]=[:]
for p in CommandLine.arguments.dropFirst(){
  guard let im=NSImage(contentsOfFile:p), let cg=im.cgImage(forProposedRect:nil,context:nil,hints:nil) else {continue}
  let w=CGFloat(cg.width), h=CGFloat(cg.height)
  let r=VNRecognizeTextRequest(); r.recognitionLevel = .accurate; r.recognitionLanguages=["hr-HR","en-US"]; r.usesLanguageCorrection=false
  try? VNImageRequestHandler(cgImage:cg,options:[:]).perform([r])
  var red:[[String:Any]]=[]
  for o in r.results ?? []{
    guard let c=o.topCandidates(1).first else {continue}
    let b=o.boundingBox
    red.append(["t":c.string,"b":[Int(b.minX*w),Int((1-b.maxY)*h),Int(b.maxX*w),Int((1-b.minY)*h)]])
  }
  izlaz[(p as NSString).lastPathComponent]=red
}
let d=try JSONSerialization.data(withJSONObject:izlaz,options:[.sortedKeys])
FileHandle.standardOutput.write(d)
