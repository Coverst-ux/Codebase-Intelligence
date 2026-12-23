#pragma once
#include "../models/scan_result.hpp"
#include "../../external/json.hpp"

using json = nlohmann::json;

json build_json(const ScanResult& result);