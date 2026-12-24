#include "models/scan_result.hpp"
#include <iostream>
#include "json_builder/json_builder.hpp"

int main(int argc, char* argv[]){
    if (argc != 2){
        std::cerr << "Codebase Intelligence: Please provide exactly one repository directory path.\n";

        return 1;
    }
    ScanResult result = scan_directory(argv[1]);    

    if (!result.valid_path){
        std::cerr << "Codebase Intelligence: The provided path is not a valid directory.\n";
        return 1;
    }

    json output = build_json(result);
    std::cout << output.dump(4) << '\n';
}
