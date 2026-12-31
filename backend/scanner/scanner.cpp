#include "scanner.hpp"
#include "../analysis/file_analysis.hpp"
#include "../analysis/dependency_analysis.hpp"
#include <vector>
#include <filesystem>
#include <string>


bool is_ignored_directory(const std::string& folder_name) {
    return folder_name == ".git" ||
           folder_name == "node_modules" ||
           folder_name == "build" ||
           folder_name == "dist" ||
           folder_name == "target";
}




ScanResult scan_directory(const std::string& target_path){
    namespace fs = std::filesystem;
    fs::path target = target_path;
    ScanResult result = { 0, 0, 0, 0, false, {}, {} };

    if (fs::exists(target) && fs::is_directory(target)){
        result.valid_path = true;
        fs::recursive_directory_iterator it(target);
        fs::recursive_directory_iterator end;


        for (; it != end; ++it) {
            const auto& entry = *it;
            if (entry.is_directory()){
                auto folder_name = entry.path().filename().string();

                if (is_ignored_directory(folder_name)){
                    it.disable_recursion_pending();
                }

                else{
                    result.directory_count++;
                }
            }
            else if (entry.is_regular_file()) {
                result.file_count++;

                SourceFile source_file;
                source_file.path = entry.path().string();
                source_file.line_count = 0;
                source_file.category = classify_file(entry.path());

                if (    source_file.category == FileCategory::Source ||
                        source_file.category == FileCategory::Header ||
                        source_file.category == FileCategory::Test ||
                        source_file.category == FileCategory::Documentation) {

                    source_file.line_count = count_lines(entry.path());
                    result.total_lines += source_file.line_count;

                    if (source_file.category == FileCategory::Source || 
                        source_file.category == FileCategory::Header || 
                        source_file.category == FileCategory::Test)
                         {
                            result.source_count++;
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
    result.dependencies = analyze_dependencies(target_path, result.source_files);
return result;
}
