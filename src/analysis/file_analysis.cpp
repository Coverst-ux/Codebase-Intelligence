#include "..\analysis\file_analysis.hpp"

SourceFile get_largest_file(const std::vector<SourceFile>& source_file){
    SourceFile largest_file;

    for (const SourceFile& file: source_file){
        if (file.line_count > largest_file.line_count){
            largest_file.line_count = file.line_count;
            largest_file.path= file.path;
        }
    }
    return largest_file;
}