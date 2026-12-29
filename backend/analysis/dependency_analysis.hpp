#pragma once

#include "../models/scan_result.hpp"
#include <string>
#include <vector>

std::vector<Dependency> analyze_dependencies(const std::string& root, const std::vector<SourceFile>& files);