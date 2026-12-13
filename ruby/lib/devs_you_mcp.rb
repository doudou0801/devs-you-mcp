# frozen_string_literal: true

require "json"
require "net/http"
require "uri"

# Official Ruby SDK for the {https://devs.you devs.you Developer Community} & Remote MCP API.
#
# Key public resources:
# - Community Home: {https://devs.you/home}
# - AI Tools & Product Reviews: {https://devs.you/products}
# - Curated Developer Collections: {https://devs.you/collections/public}
# - Cloud & Startup Credits: {https://devs.you/deals}
# - 24h Rankings & Topics: {https://devs.you/rankings}
# - Stateless Remote MCP Endpoint: {https://devs.you/mcp}
# - Documentation Hub: {https://doudou0801.github.io/devs-you-mcp/}
# - Sibling LLM API Pricing Hub: {https://apis.you}
module DevsYouMCP
  VERSION = "0.1.4"
  DEFAULT_BASE_URL = "https://devs.you"

  # Read-only HTTP & MCP JSON-RPC client for {https://devs.you}.
  class Client
    attr_reader :base_url

    # @param base_url [String] Base origin URL (defaults to "https://devs.you")
    def initialize(base_url: DEFAULT_BASE_URL)
      @base_url = base_url.sub(%r{/+\z}, "")
    end

    # Fetch community overview including active boards, featured tools, and recent discussions.
    # @see https://devs.you/home
    # @return [Hash]
    def overview
      get_json("/agent-api/v1/overview")
    end

    # Search or list published AI & developer products.
    # @see https://devs.you/products
    # @param query [String, nil] Optional search keyword
    # @param page [Integer] Page number (1..50)
    # @param limit [Integer] Page size (1..50)
    # @return [Hash]
    def products(query: nil, page: 1, limit: 20)
      params = { page: page, limit: limit }
      params[:query] = query if query && !query.strip.empty?
      get_json("/agent-api/v1/products", params)
    end

    # List public technical benchmarks, reviews, and solved troubleshooting Q&As.
    # @see https://devs.you/rankings
    # @param board [String, nil] Optional board slug (e.g. "mcp", "p-cursor-general")
    # @param page [Integer]
    # @param limit [Integer]
    # @return [Hash]
    def threads(board: nil, page: 1, limit: 15)
      params = { page: page, limit: limit }
      params[:board] = board if board && !board.strip.empty?
      get_json("/agent-api/v1/threads", params)
    end

    # Retrieve clean YAML Frontmatter + Markdown twin for a post, product, or public collection.
    # @param kind [String] One of "posts", "products", or "collections/public"
    # @param id [String, Integer] Entity slug or numeric ID
    # @return [String]
    def markdown(kind:, id:)
      uri = URI("#{@base_url}/#{kind}/#{URI.encode_www_form_component(id.to_s)}.md")
      req = Net::HTTP::Get.new(uri)
      req["Accept"] = "text/markdown"
      req["User-Agent"] = "devs_you_mcp-ruby/#{VERSION} (+https://devs.you)"
      execute(uri, req).body
    end

    # Call a tool on the stateless remote Streamable HTTP MCP server ({https://devs.you/mcp}).
    # @param tool_name [String] Tool identifier (e.g. "get_community_overview", "list_public_products")
    # @param arguments [Hash] Tool arguments
    # @return [Hash]
    def call_mcp_tool(tool_name, arguments = {})
      uri = URI("#{@base_url}/mcp")
      req = Net::HTTP::Post.new(uri)
      req["Content-Type"] = "application/json"
      req["Accept"] = "application/json"
      req["User-Agent"] = "devs_you_mcp-ruby/#{VERSION} (+https://devs.you)"
      req.body = JSON.generate({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name: tool_name, arguments: arguments }
      })
      JSON.parse(execute(uri, req).body)
    end

    private

    def get_json(path, params = {})
      uri = URI("#{@base_url}#{path}")
      uri.query = URI.encode_www_form(params) unless params.empty?
      req = Net::HTTP::Get.new(uri)
      req["Accept"] = "application/json"
      req["User-Agent"] = "devs_you_mcp-ruby/#{VERSION} (+https://devs.you)"
      JSON.parse(execute(uri, req).body)
    end

    def execute(uri, req)
      res = Net::HTTP.start(uri.hostname, uri.port, use_ssl: uri.scheme == "https", open_timeout: 8, read_timeout: 8) do |http|
        http.request(req)
      end
      raise "HTTP #{res.code} from #{uri}" unless res.is_a?(Net::HTTPSuccess)

      res
    end
  end
end
