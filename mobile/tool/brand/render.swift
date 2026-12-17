// Run from mobile/ with swift tool/brand/render.swift on macOS.
import AppKit

let source = URL(fileURLWithPath: "tool/brand/agri_mark.svg")
guard let mark = NSImage(contentsOf: source) else { fatalError("Cannot load the Agri System mark") }

func render(_ destination: String, size: Int, scale: CGFloat = 1, opaque: Bool = false) throws {
    let alpha = opaque ? CGImageAlphaInfo.noneSkipLast : .premultipliedLast
    let bitmap = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8,
        bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: alpha.rawValue)!
    let canvas = NSGraphicsContext(cgContext: bitmap, flipped: false)
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = canvas
    canvas.imageInterpolation = .high
    let rect = NSRect(x: 0, y: 0, width: size, height: size)
    if opaque {
        NSColor(red: 1, green: 0.987, blue: 0.946, alpha: 1).setFill()
        rect.fill()
    }
    let padding = (1 - scale) * CGFloat(size) / 2
    mark.draw(in: rect.insetBy(dx: padding, dy: padding))
    NSGraphicsContext.restoreGraphicsState()
    let url = URL(fileURLWithPath: destination)
    try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
    let png = CGImageDestinationCreateWithURL(url as CFURL, "public.png" as CFString, 1, nil)!
    CGImageDestinationAddImage(png, bitmap.makeImage()!, nil)
    precondition(CGImageDestinationFinalize(png), "Cannot write \(destination)")
}

try render("assets/images/agri_mark.png", size: 384)

let catalog = "ios/Runner/Assets.xcassets"
let icons = "\(catalog)/AppIcon.appiconset"
let contents = try Data(contentsOf: URL(fileURLWithPath: "\(icons)/Contents.json"))
struct IconCatalog: Decodable {
    struct Entry: Decodable {
        let filename, size, scale: String
    }
    let images: [Entry]
}
for entry in try JSONDecoder().decode(IconCatalog.self, from: contents).images {
    let points = Double(entry.size.split(separator: "x")[0])!
    let scale = Double(entry.scale.dropLast())!
    try render("\(icons)/\(entry.filename)", size: Int(points * scale), scale: 0.76, opaque: true)
}
for factor in 1...3 {
    let suffix = factor == 1 ? "" : "@\(factor)x"
    try render("\(catalog)/LaunchImage.imageset/LaunchImage\(suffix).png", size: 88 * factor)
}
let resources = "android/app/src/main/res"
for (density, pixels) in [("mdpi",48), ("hdpi",72), ("xhdpi",96), ("xxhdpi",144), ("xxxhdpi",192)] {
    try render("\(resources)/mipmap-\(density)/ic_launcher.png", size: pixels, scale: 0.76, opaque: true)
}
try render("\(resources)/drawable-xxxhdpi/agri_launch.png", size: 352)
try render("\(resources)/drawable-xxxhdpi/agri_foreground.png", size: 432, scale: 0.57)
