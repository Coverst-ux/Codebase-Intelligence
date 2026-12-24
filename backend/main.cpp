#include "models/scan_result.hpp"
#include <iostream>
#include "json_builder/json_builder.hpp"

int main(int argc, char* argv[]){
    if (argc < 2){
        std::cerr << "Error: Please provide a directory path\n";

        return 1;
    }
    ScanResult result = scan_directory(argv[1]);    

    if (!result.valid_path){
        std::cerr << "Invalid directory path \n";
        return 1;
    }

    json output = build_json(result);
    std::cout << output.dump(4) << '\n';
}
