
#include "analysis/file_analysis.hpp"
#include "scanner/scanner.hpp"
#include "models/scan_result.hpp"
#include "../external/json.hpp"
#include <iostream>
#include "json_builder/json_builder.hpp"

using json = nlohmann::json;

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

int main(int argc, char* argv[]){
    if (argc < 2){
        std::cerr << "Error: Please provide a directory path\n";

        return 1;
    }
    ScanResult result = scan_directory(argv[1]);    

    if (!result.valid_path){
        std::cerr << "Invalid directory path \n";
        return 1;
    }

    json files = json::array();
    for (const auto& file : result.source_files ){
        json file_json = {
            {"path", file.path},
            {"line_count", file.line_count},
            {"category", category_to_string(file.category)}
        };
        files.push_back(file_json);
    }

    json output = {
    {"file_count", result.file_count},
    {"directory_count", result.directory_count},
    {"source_count", result.source_count},
    {"total_lines", result.total_lines},
    {"valid_path", result.valid_path}
    };

    output["source_files"] = files;

    std::cout << output.dump(4);
}
