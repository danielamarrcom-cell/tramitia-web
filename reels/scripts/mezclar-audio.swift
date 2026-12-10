// Une un mp4 sin sonido con una pista de audio (m4a/wav) sin recomprimir el video.
// Uso: mezclar-audio <video.mp4> <audio.m4a> <salida.mp4>
import AVFoundation
let a = CommandLine.arguments
guard a.count == 4 else { print("uso: mezclar-audio <video> <audio> <salida>"); exit(2) }
let v = AVURLAsset(url: URL(fileURLWithPath: a[1])), s = AVURLAsset(url: URL(fileURLWithPath: a[2]))
let comp = AVMutableComposition()
let sem = DispatchSemaphore(value: 0)
Task {
  do {
    let vt = try await v.loadTracks(withMediaType: .video)[0], st = try await s.loadTracks(withMediaType: .audio)[0]
    let dur = try await v.load(.duration)
    let cv = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
    try cv.insertTimeRange(CMTimeRange(start: .zero, duration: dur), of: vt, at: .zero)
    cv.preferredTransform = try await vt.load(.preferredTransform)
    let ca = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)!
    let ad = try await s.load(.duration)
    try ca.insertTimeRange(CMTimeRange(start: .zero, duration: min(ad, dur)), of: st, at: .zero)
    try? FileManager.default.removeItem(atPath: a[3])
    let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetPassthrough)!
    ex.outputURL = URL(fileURLWithPath: a[3]); ex.outputFileType = .mp4
    await ex.export()
    print(ex.status == .completed ? "OK \(a[3])" : "ERROR \(String(describing: ex.error))")
  } catch { print("ERROR \(error)") }
  sem.signal()
}
sem.wait()
