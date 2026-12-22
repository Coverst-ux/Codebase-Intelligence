
#include "analysis/file_analysis.hpp"
#include "scanner/scanner.hpp"
#include "models/scan_result.hpp"
#include <iostream>

int main(int argc, char* argv[]){
    if (argc < 2){
        std::cout << "Error: Please provide a directory path\n";

        return 1;
    }
    ScanResult result = scan_directory(argv[1]);    

    if (!result.valid_path){
        std::cout << "Invalid directory path \n";
        return 1;
    }

    std::cout << "Files: " << result.file_count << '\n';
    std::cout << "Directories: " << result.directory_count << '\n';
    std::cout << "Source files: " << result.source_count << '\n';
    std::cout << "Number of Lines: " << result.total_lines << '\n';
    SourceFile largest = get_largest_file(result.source_files);

    std::cout << "\nLargest source file:\n";
    std::cout << largest.path << "   " << largest.line_count << " lines\n";

    for (const auto& file : result.source_files){
        std::cout << file.path << " "<< "LINE NUMBERS:" << file.line_count << '\n';
    }
}
