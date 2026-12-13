import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

/// Official Swift SDK for the [devs.you](https://devs.you) Developer Community & Remote Model Context Protocol (MCP) API.
///
/// Provides zero-dependency read-only access to public AI coding benchmarks, developer tool profiles,
/// curated collections, and token-lean Markdown twins:
/// - Community Home: https://devs.you/home
/// - AI Tools & Product Reviews: https://devs.you/products
/// - Curated Developer Collections: https://devs.you/collections/public
/// - Cloud & Startup Credits: https://devs.you/deals
/// - 24h Rankings: https://devs.you/rankings
/// - Remote Streamable HTTP MCP: https://devs.you/mcp
/// - Sibling LLM Pricing Hub: https://apis.you
public struct DevsYouClient: Sendable {
    public static let sdkVersion = "0.1.4"
    public let baseURL: URL

    public init(baseURL: URL = URL(string: "https://devs.you")!) {
        self.baseURL = baseURL
    }

    /// Fetch the community overview JSON snapshot (`/agent-api/v1/overview`).
    public func fetchOverviewData() async throws -> Data {
        try await get(path: "/agent-api/v1/overview", accept: "application/json")
    }

    /// Search or paginate published AI & developer products (`/agent-api/v1/products`).
    public func listProductsData(query: String? = nil, page: Int = 1, limit: Int = 20) async throws -> Data {
        var items: [URLQueryItem] = [
            URLQueryItem(name: "page", value: String(max(1, page))),
            URLQueryItem(name: "limit", value: String(min(50, max(1, limit))))
        ]
        if let q = query, !q.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            items.append(URLQueryItem(name: "query", value: q))
        }
        return try await get(path: "/agent-api/v1/products", queryItems: items, accept: "application/json")
    }

    /// List recent public technical threads and solved Q&As (`/agent-api/v1/threads`).
    public func listThreadsData(board: String? = nil, page: Int = 1, limit: Int = 15) async throws -> Data {
        var items: [URLQueryItem] = [
            URLQueryItem(name: "page", value: String(max(1, page))),
            URLQueryItem(name: "limit", value: String(min(50, max(1, limit))))
        ]
        if let b = board, !b.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            items.append(URLQueryItem(name: "board", value: b))
        }
        return try await get(path: "/agent-api/v1/threads", queryItems: items, accept: "application/json")
    }

    /// Fetch clean YAML Frontmatter + Markdown twin for a public post, product, or collection.
    public func fetchMarkdownTwin(kind: String, identifier: String) async throws -> String {
        let safeKind = kind.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed) ?? kind
        let safeId = identifier.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed) ?? identifier
        let data = try await get(path: "/\(safeKind)/\(safeId).md", accept: "text/markdown")
        return String(decoding: data, as: UTF8.self)
    }

    private func get(path: String, queryItems: [URLQueryItem] = [], accept: String) async throws -> Data {
        var comps = URLComponents(url: baseURL.appendingPathComponent(path), resolvingAgainstBaseURL: false)!
        if !queryItems.isEmpty {
            comps.queryItems = queryItems
        }
        guard let url = comps.url else {
            throw URLError(.badURL)
        }
        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        request.setValue(accept, forHTTPHeaderField: "Accept")
        request.setValue("DevsYouSwiftSDK/\(Self.sdkVersion) (+https://devs.you)", forHTTPHeaderField: "User-Agent")
        let (data, response) = try await URLSession.shared.data(for: request)
        if let http = response as? HTTPURLResponse, !(200...299).contains(http.statusCode) {
            throw URLError(.badServerResponse)
        }
        return data
    }
}
