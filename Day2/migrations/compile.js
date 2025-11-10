const solc = require("solc");
const fs = require("fs");
const { Web3 } = require("web3"); // Don't need to import Contract separately

const web3 = new Web3("http://127.0.0.1:7545");

const fileContent = fs.readFileSync("../contracts/HelloWorld.sol").toString();

console.log("Source Code:\n", fileContent);

const input = {
  language: "Solidity",
  sources: {
    "HelloWorld.sol": { content: fileContent },
  },
  settings: { 
    outputSelection: { 
      "*": { 
        "*": ["*"] 
      } 
    } 
  },
};

const output = JSON.parse(solc.compile(JSON.stringify(input)));

console.log("Compilation Output:\n", output);

// Check for compilation errors
if (output.errors) {
  output.errors.forEach(error => {
    console.log(error.formattedMessage);
  });
}

const ABI = output.contracts["HelloWorld.sol"]["HelloWorld"].abi;
const bytecode = output.contracts["HelloWorld.sol"]["HelloWorld"].evm.bytecode.object;

console.log("\nABI:", JSON.stringify(ABI, null, 2));
console.log("\nBytecode:", bytecode);

// Fixed: typo "comtract" -> "contract"
const contract = new web3.eth.Contract(ABI);

let defaultAccount;
web3.eth.getAccounts().then((accounts) => {
    console.log("\nAvailable accounts:", accounts);
    defaultAccount = accounts[0];
    console.log("Default account set to:", defaultAccount);
    
    // Fixed: use contract.deploy() not Contract.deploy()
    // Fixed: removed incorrect .on("receipt",(receipt)) syntax
    // Fixed: added arguments parameter for constructor
    return contract.deploy({
        data: "0x" + bytecode,
        arguments: ["Hello, World!"] // Constructor parameter
    })
    .send({
        from: defaultAccount, 
        gas: 1500000, 
        gasPrice: '30000000000'
    });
})
.then((deployedContract) => {
    console.log("\nContract deployed at address:", deployedContract.options.address);
    
    // Test the deployed contract
    return deployedContract.methods.getMessage().call();
})
.then((message) => {
    console.log("Message from contract:", message);
})
.catch((error) => {
    console.error("Error:", error);
});