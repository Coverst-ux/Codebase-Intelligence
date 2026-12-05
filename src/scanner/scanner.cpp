#include "scanner.hpp"
#include "file_analysis.hpp"
#include <vector>
#include <algorithm>
#include <filesystem>
#include <string>
#include <fstream>



bool is_ignored_directory(const std::string& folder_name) {
    return folder_name == ".git" ||
           folder_name == "node_modules" ||
           folder_name == "build";
}

const std::vector<std::string> supported_extensions = {
    ".cpp", ".hpp", ".h", ".cc",
    ".py", ".js", ".ts"
};

bool is_source_file(const std::string& extension) {
    return std::find(
        supported_extensions.begin(),
        supported_extensions.end(),
        extension
    ) != supported_extensions.end();
}

ScanResult scan_directory(const std::string& target_path){
    namespace fs = std::filesystem;
    fs::path target = target_path;
    ScanResult result = { 0, 0, 0, 0, false, {} };

    if (fs::exists(target) && fs::is_directory(target)){
        result.valid_path = true;
        fs::recursive_directory_iterator it(target);
        fs::recursive_directory_iterator end;


        for (; it != end; ++it) {
            const auto& entry = *it;
            if (entry.is_directory()){
                result.directory_count++;

                auto folder_name = entry.path().filename().string();

                if (is_ignored_directory(folder_name)){
                    it.disable_recursion_pending();
                }
            }
            else if (entry.is_regular_file()) {
                result.file_count++;
                auto extension = entry.path().extension().string();
                
                SourceFile source_file;
                source_file.path = entry.path().string();
                source_file.line_count = 0;
                source_file.category = classify_file(entry.path());

                if (    source_file.category == FileCategory::Source ||
                        source_file.category == FileCategory::Header ||
                        source_file.category == FileCategory::Test ||
                        source_file.category == FileCategory::Documentation) {


                    if (is_source_file(extension)) result.source_count++;
                    
                    
                    std::ifstream file(entry.path());

                    std::string line;

                    while (std::getline(file, line)){
                        result.total_lines++;
                        source_file.line_count++;
                    }

                }
                result.source_files.push_back(source_file);
            }

            else {
            }
    } 

    }

    else if (!fs::exists(target)){
    }
    else{
    }

return result;
}
