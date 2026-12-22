#include "..\analysis\file_analysis.hpp"
#include <filesystem>
#include <algorithm>
#include <fstream>

const std::vector<std::string> source_extensions = {
    ".cpp", ".cc", ".py", ".js", ".ts"
};

const std::vector<std::string> header_extensions = {
    ".hpp", ".h"
};

const std::vector<std::string> config_extensions = {
    ".json", ".yaml", ".yml", ".toml"
};

const std::vector<std::string> documentation_extensions = {
    ".md", ".txt"
};

SourceFile get_largest_file(const std::vector<SourceFile>& source_file){
    SourceFile largest_file{"", 0};

    for (const SourceFile& file: source_file){
        if (file.line_count > largest_file.line_count){
            largest_file.line_count = file.line_count;
            largest_file.path= file.path;
        }
    }
    return largest_file;
}

int count_lines(const std::filesystem::path& path){
    std::ifstream file(path);
    std::string line;
    int line_count = 0;

    while (std::getline(file, line)) {
        line_count++;
    }

    return line_count;
}

FileCategory classify_file(const std::filesystem::path& path){

    std::string filename = path.stem().string();



    std::filesystem::path current = path.parent_path();
    std::string extension = path.extension().string();
    bool is_code_file = false;
    FileCategory category = FileCategory::Unknown;
    
    if (std::find(source_extensions.begin(), source_extensions.end(), extension) != source_extensions.end()) {
        category =  FileCategory::Source;
        is_code_file = true;
    }

    if (std::find(header_extensions.begin(), header_extensions.end(), extension) != header_extensions.end()) {
        category =  FileCategory::Header;
        is_code_file = true;
    }

    if (std::find(config_extensions.begin(), config_extensions.end(), extension) != config_extensions.end()) {
        category =  FileCategory::Configuration;
    }

    if (std::find(documentation_extensions.begin(), documentation_extensions.end(), extension) != documentation_extensions.end()) {
        category =  FileCategory::Documentation;
    }
    if (is_code_file){

        if (filename.starts_with("test_") || filename.ends_with("_test")) {
        category = FileCategory::Test;
    }

    while (!current.empty()){
     if (current.filename() == "test" || current.filename() == "tests"){
            category =  FileCategory::Test;
        }

        std::filesystem::path parent = current.parent_path();

        if (parent == current){
            break;
        }

        current = parent;
    }}


    return category;
}
