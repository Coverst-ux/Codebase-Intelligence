#pragma once
#include <string>
#include <vector>

struct SourceFile {
    std::string path;
    int line_count;
};

struct ScanResult {
    int file_count;
    int directory_count;
    int source_count;
    int total_lines;
    bool valid_path;
    std::vector<SourceFile> source_files;
};

ScanResult scan_directory(const std::string& target);
