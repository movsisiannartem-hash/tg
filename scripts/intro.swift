// macOS offline encoder for the Telegram launch film.
import AVFoundation
import ImageIO

let size = 384
let target = URL(fileURLWithPath:"private/blender/intro-\(UUID().uuidString).mp4")
let writer = try AVAssetWriter(outputURL:target,fileType:.mp4)
writer.shouldOptimizeForNetworkUse = true
let input = AVAssetWriterInput(mediaType:.video,outputSettings:[
    AVVideoCodecKey:AVVideoCodecType.h264,
    AVVideoWidthKey:size, AVVideoHeightKey:size,
    AVVideoCompressionPropertiesKey:[
        AVVideoAverageBitRateKey:360000,
        AVVideoExpectedSourceFrameRateKey:60,
        AVVideoMaxKeyFrameIntervalKey:84
    ]
])
let adapter = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:input,
    sourcePixelBufferAttributes:[
        kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,
        kCVPixelBufferWidthKey as String:size,kCVPixelBufferHeightKey as String:size
    ])
writer.add(input)
guard writer.startWriting() else { fatalError("Cannot start encoder") }
writer.startSession(atSourceTime:.zero)
for i in 0..<84 {
    while !input.isReadyForMoreMediaData {
        guard writer.status == .writing else {fatalError("Encoding failed")}
        Thread.sleep(forTimeInterval:0.005)
    }
    autoreleasepool {
        let path = String(format:"private/blender/frame%02d.png",i+1)
        let source = CGImageSourceCreateWithURL(URL(fileURLWithPath:path) as CFURL,nil)!
        let image = CGImageSourceCreateImageAtIndex(source,0,nil)!
        var buffer:CVPixelBuffer?
        CVPixelBufferPoolCreatePixelBuffer(nil,adapter.pixelBufferPool!,&buffer)
        let pixel = buffer!
        CVPixelBufferLockBaseAddress(pixel,[])
        let context = CGContext(data:CVPixelBufferGetBaseAddress(pixel),width:size,height:size,
            bitsPerComponent:8,bytesPerRow:CVPixelBufferGetBytesPerRow(pixel),
            space:CGColorSpace(name:CGColorSpace.sRGB)!,
            bitmapInfo:CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue)!
        context.interpolationQuality = .high
        context.draw(image,in:CGRect(x:0,y:0,width:size,height:size))
        CVPixelBufferUnlockBaseAddress(pixel,[])
        guard adapter.append(pixel,withPresentationTime:CMTime(value:Int64(i),timescale:60)) else {fatalError("Frame failed")}
    }
}
writer.endSession(atSourceTime:CMTime(value:84,timescale:60))
input.markAsFinished()
let done = DispatchSemaphore(value:0)
writer.finishWriting {done.signal()}
done.wait()
guard writer.status == .completed else {fatalError("Encoding failed")}
try Data(contentsOf:target).write(to:URL(fileURLWithPath:"public/organic-intro.mp4"),options:.atomic)
try FileManager.default.removeItem(at:target)
