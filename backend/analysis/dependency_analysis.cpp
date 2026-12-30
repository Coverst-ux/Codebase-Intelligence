#include "dependency_analysis.hpp"
#include <filesystem>
#include <fstream>
#include <string>
#include <algorithm>

std::vector<Dependency> analyze_dependencies(const std::string& root, const std::vector<SourceFile>& files){

    std::vector<Dependency> dependencies;
    for (const auto& file : files){
        std::ifstream input(file.path);

        if(!input.is_open()) continue;

        std::string line;
        while (std::getline(input,line)){
            
            if (line.find("#include") == std::string::npos) continue;
            
            std::size_t start = line.find_first_of("\"<");
            
            if (start != std::string::npos){
                std::size_t end = line.find_first_of("\">", start + 1);

                if (end != std::string::npos){
                    std::string included_file = line.substr(start + 1, end - start - 1);

                    std::filesystem::path current_file(file.path);

                    std::filesystem::path included_path = current_file.parent_path() / included_file;

                    if (!std::filesystem::exists(included_path)){
                        included_path = std::filesystem::path(root) / included_file;
                    }

                    if (std::filesystem::exists(included_path) && std::filesystem::is_regular_file(included_path)){
                        Dependency dependency = {
                            std::filesystem::relative(file.path, root).string(),
                            std::filesystem::relative(included_path, root).string()
                        };

                        dependencies.push_back(dependency);
                    }
                }
            }
        }


    }
    return dependencies;
}   