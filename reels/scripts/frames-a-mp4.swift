// Une fotogramas JPEG en un .mp4 H.264 (compatible con Instagram) con AVFoundation. Uso: frames-a-mp4 <carpeta> <salida.mp4> [fps]
import AVFoundation
import AppKit

let args = CommandLine.arguments
guard args.count >= 3 else { print("uso: frames-a-mp4 <carpeta> <salida.mp4> [fps]"); exit(1) }
let carpeta = args[1], salida = URL(fileURLWithPath: args[2]), fps = Int32(args.count > 3 ? args[3] : "30")!
let archivos = try FileManager.default.contentsOfDirectory(atPath: carpeta).filter { $0.hasSuffix(".jpg") }.sorted()
guard let primero = NSImage(contentsOfFile: carpeta + "/" + archivos[0]), let cg0 = primero.cgImage(forProposedRect: nil, context: nil, hints: nil) else { print("sin cuadros"); exit(1) }
let ancho = cg0.width, alto = cg0.height
try? FileManager.default.removeItem(at: salida)
let writer = try AVAssetWriter(outputURL: salida, fileType: .mp4)
let ajustes: [String: Any] = [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: ancho, AVVideoHeightKey: alto,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 9_000_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoMaxKeyFrameIntervalKey: Int(fps) * 2]
]
let entrada = AVAssetWriterInput(mediaType: .video, outputSettings: ajustes)
entrada.expectsMediaDataInRealTime = false
let adaptador = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: entrada, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: ancho, kCVPixelBufferHeightKey as String: alto])
writer.add(entrada); writer.startWriting(); writer.startSession(atSourceTime: .zero)

func buffer(_ ruta: String) -> CVPixelBuffer? {
  guard let img = NSImage(contentsOfFile: ruta), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { return nil }
  var pb: CVPixelBuffer?
  CVPixelBufferCreate(nil, ancho, alto, kCVPixelFormatType_32BGRA, nil, &pb)
  guard let b = pb else { return nil }
  CVPixelBufferLockBaseAddress(b, [])
  let ctx = CGContext(data: CVPixelBufferGetBaseAddress(b), width: ancho, height: alto, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(b), space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)
  ctx?.draw(cg, in: CGRect(x: 0, y: 0, width: ancho, height: alto))
  CVPixelBufferUnlockBaseAddress(b, [])
  return b
}
for (i, nombre) in archivos.enumerated() {
  while !entrada.isReadyForMoreMediaData { usleep(2000) }
  if let b = buffer(carpeta + "/" + nombre) { adaptador.append(b, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: fps)) }
}
entrada.markAsFinished()
let sem = DispatchSemaphore(value: 0)
writer.finishWriting { sem.signal() }
sem.wait()
print(writer.status == .completed ? "OK \(archivos.count) cuadros → \(salida.path)" : "ERROR \(String(describing: writer.error))")
