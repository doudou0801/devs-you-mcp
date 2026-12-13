# frozen_string_literal: true

Gem::Specification.new do |spec|
  spec.name          = "devs_you_mcp"
  spec.version       = "0.1.4"
  spec.authors       = ["devs.you Community"]
  spec.email         = ["hello@devs.you"]

  spec.summary       = "Official Ruby SDK & MCP client for devs.you — AI coding benchmarks, tool reviews, and developer Q&A."
  spec.description   = "Zero-dependency Ruby client for querying public AI coding benchmarks, developer tool profiles, cloud startup credits, curated collections, and remote Streamable HTTP Model Context Protocol (MCP) tools on https://devs.you."
  spec.homepage      = "https://devs.you"
  spec.license       = "MIT"
  spec.required_ruby_version = ">= 3.0.0"

  spec.metadata["homepage_uri"]      = "https://devs.you"
  spec.metadata["source_code_uri"]   = "https://github.com/doudou0801/devs-you-mcp"
  spec.metadata["documentation_uri"] = "https://doudou0801.github.io/devs-you-mcp/"
  spec.metadata["bug_tracker_uri"]   = "https://github.com/doudou0801/devs-you-mcp/issues"

  spec.files         = ["lib/devs_you_mcp.rb", "../README.md", "../LICENSE"].select { |f| File.exist?(File.expand_path(f, __dir__)) }
  spec.files         = ["lib/devs_you_mcp.rb"] if spec.files.empty?
  spec.require_paths = ["lib"]
end
