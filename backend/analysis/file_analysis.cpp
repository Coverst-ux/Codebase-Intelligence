#include "..\analysis\file_analysis.hpp"
#include <filesystem>
#include <algorithm>
#include <fstream>

const std::vector<std::string> source_extensions = {
    ".cpp", ".cc", ".py", ".js", ".ts", ".html", ".css", ".tsx", ".jsx", ".rs"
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

const std::vector<std::string> binary_extensions = {
    ".exe", ".dll", ".pyd", ".so"
};

const std::vector<std::string> asset_extensions = {
    ".png", ".jpg", ".jpeg", ".svg", ".mp4", ".wav"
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
    std::transform(filename.begin(), filename.end(), filename.begin(), [](unsigned char c){ return std::tolower(c);});


    std::filesystem::path current = path.parent_path();
    std::string extension = path.extension().string();

    std::transform(extension.begin(), extension.end(), extension.begin(), [](unsigned char c){ return std::tolower(c);});

    bool is_code_file = false;
    FileCategory category = FileCategory::Unknown;
    
    if (filename == ".gitignore"){
        category = FileCategory::Configuration;
    }

    else if (filename == "cmakelists"){
        category = FileCategory::Configuration;
    }

    else if (std::find(source_extensions.begin(), source_extensions.end(), extension) != source_extensions.end()) {
        category =  FileCategory::Source;
        is_code_file = true;
    }

    else if (std::find(header_extensions.begin(), header_extensions.end(), extension) != header_extensions.end()) {
        category =  FileCategory::Header;
        is_code_file = true;
    }

    else if (std::find(config_extensions.begin(), config_extensions.end(), extension) != config_extensions.end()) {
        category =  FileCategory::Configuration;
    }

    else if (std::find(documentation_extensions.begin(), documentation_extensions.end(), extension) != documentation_extensions.end()) {
        category =  FileCategory::Documentation;
    }

    else if (std::find(binary_extensions.begin(), binary_extensions.end(), extension) != binary_extensions.end()) {
        category =  FileCategory::Binary;
    }

    else if (std::find(asset_extensions.begin(), asset_extensions.end(), extension) != asset_extensions.end()) {
        category =  FileCategory::Asset;
    }
    
    if (is_code_file){

        if (filename == "test" || filename.starts_with("test_") || filename.ends_with("_test")) {
            category = FileCategory::Test;
        }

    while (!current.empty()){

    std::string directory_name = current.filename().string();
    
    std::transform(directory_name.begin(), directory_name.end(), directory_name.begin(), [](unsigned char c){ return std::tolower(c);});

    if (directory_name == "test" || directory_name == "tests"){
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
