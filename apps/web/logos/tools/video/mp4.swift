// Joins numbered JPEG frames into an H.264 MP4 with the macOS encoder
// (AVFoundation), so no ffmpeg with H.264 is needed. Used by ../video.mjs.
//
//   swiftc -O mp4.swift -o mp4 && ./mp4 <frames-dir> <fps> <width> <height> <out.mp4>
//
// High profile, 8 Mbit/s (YouTube's figure for 1080p at 30 fps), BT.709
// colour, a key frame every two seconds, no audio track.
import AVFoundation
import CoreGraphics
import Foundation
import ImageIO

let args = CommandLine.arguments
guard args.count == 6, let fps = Int32(args[2]), let width = Int(args[3]), let height = Int(args[4]) else {
  FileHandle.standardError.write("usage: mp4 <frames-dir> <fps> <width> <height> <out.mp4>\n".data(using: .utf8)!)
  exit(2)
}
let framesDir = URL(fileURLWithPath: args[1])
let out = URL(fileURLWithPath: args[5])
try? FileManager.default.removeItem(at: out)

let writer = try AVAssetWriter(outputURL: out, fileType: .mp4)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264,
  AVVideoWidthKey: width,
  AVVideoHeightKey: height,
  AVVideoColorPropertiesKey: [
    AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
    AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
    AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2,
  ],
  AVVideoCompressionPropertiesKey: [
    AVVideoAverageBitRateKey: 8_000_000,
    AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
    AVVideoMaxKeyFrameIntervalKey: Int(fps) * 2,
    AVVideoExpectedSourceFrameRateKey: Int(fps),
  ],
])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
  kCVPixelBufferWidthKey as String: width,
  kCVPixelBufferHeightKey as String: height,
])
writer.add(input)
guard writer.startWriting() else {
  FileHandle.standardError.write("cannot start: \(String(describing: writer.error))\n".data(using: .utf8)!)
  exit(1)
}
writer.startSession(atSourceTime: .zero)

let frames = try FileManager.default.contentsOfDirectory(atPath: framesDir.path)
  .filter { $0.hasSuffix(".jpg") }
  .sorted()
let sRGB = CGColorSpace(name: CGColorSpace.sRGB)!

for (index, name) in frames.enumerated() {
  guard
    let source = CGImageSourceCreateWithURL(framesDir.appendingPathComponent(name) as CFURL, nil),
    let image = CGImageSourceCreateImageAtIndex(source, 0, nil),
    let pool = adaptor.pixelBufferPool
  else {
    FileHandle.standardError.write("cannot read \(name)\n".data(using: .utf8)!)
    exit(1)
  }
  while !input.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.002) }
  var buffer: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, pool, &buffer)
  guard let pixels = buffer else { exit(1) }
  CVPixelBufferLockBaseAddress(pixels, [])
  let context = CGContext(
    data: CVPixelBufferGetBaseAddress(pixels),
    width: width,
    height: height,
    bitsPerComponent: 8,
    bytesPerRow: CVPixelBufferGetBytesPerRow(pixels),
    space: sRGB,
    bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue
  )!
  context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
  CVPixelBufferUnlockBaseAddress(pixels, [])
  adaptor.append(pixels, withPresentationTime: CMTime(value: CMTimeValue(index), timescale: fps))
}

input.markAsFinished()
let finished = DispatchSemaphore(value: 0)
writer.finishWriting { finished.signal() }
finished.wait()
guard writer.status == .completed else {
  FileHandle.standardError.write("failed: \(String(describing: writer.error))\n".data(using: .utf8)!)
  exit(1)
}
print(out.path)
