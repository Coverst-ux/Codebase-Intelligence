#include "../json_builder/json_builder.hpp"

std::string category_to_string(FileCategory category){
    switch(category){
        case FileCategory::Source:
        return "Source";

        case FileCategory::Header:
        return "Header";

        case FileCategory::Test:
        return "Test";

        case FileCategory::Documentation:
        return "Documentation";

        case FileCategory::Configuration:
        return "Configuration";

        case FileCategory::Binary:
        return "Binary";

        case FileCategory::Asset:
        return "Asset";

        case FileCategory::Unknown:
        return "Unknown";

    }
    return "Unknown";
}

json build_json(const ScanResult& result){
    json files = json::array();

    for (const auto& file : result.source_files ){
            json file_json = {
                {"path", file.path},
                {"line_count", file.line_count},
                {"category", category_to_string(file.category)}
            };
            files.push_back(file_json);
        }

    json dependency_list = json::array();

    for (const auto& dependency : result.dependencies){
        dependency_list.push_back({
            {"source", dependency.source},
            {"target", dependency.target}
        });
    }

    json output = {
    {"file_count", result.file_count},
    {"directory_count", result.directory_count},
    {"source_count", result.source_count},
    {"total_lines", result.total_lines},
    {"valid_path", result.valid_path},
    };

    output["source_files"] = files;
    output["dependencies"] = dependency_list;

    return output;
}
