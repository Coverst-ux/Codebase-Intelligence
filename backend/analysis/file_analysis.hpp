#include <vector>
#include <filesystem>
#include "../models/scan_result.hpp"

SourceFile get_largest_file(const std::vector<SourceFile>& source_file);
FileCategory classify_file(const std::filesystem::path& path);
int count_lines(const std::filesystem::path& path);
