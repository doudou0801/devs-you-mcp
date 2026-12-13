// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "DevsYouMCP",
    platforms: [
        .macOS(.v13),
        .iOS(.v16),
        .tvOS(.v16),
        .watchOS(.v9)
    ],
    products: [
        .library(
            name: "DevsYouMCP",
            targets: ["DevsYouMCP"]
        )
    ],
    targets: [
        .target(
            name: "DevsYouMCP",
            path: "Sources/DevsYouMCP"
        )
    ]
)
