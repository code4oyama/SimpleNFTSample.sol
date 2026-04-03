const { ethers } = require("hardhat");

async function main() {
  console.log("MyNFTコントラクトをデプロイしています...");

  // Get the contract factory
  const MyNFT = await ethers.getContractFactory("MyNFT");

  // Deploy the contract
  const myNFT = await MyNFT.deploy();

  // Wait for deployment to be mined
  await myNFT.waitForDeployment();

  const contractAddress = await myNFT.getAddress();
  console.log(`MyNFTがデプロイされました: ${contractAddress}`);

  // Get the deployer address
  const [deployer] = await ethers.getSigners();
  console.log(`デプロイアドレス: ${deployer.address}`);
  console.log(`デプロイアドレスの残高: ${ethers.formatEther(await ethers.provider.getBalance(deployer.address))} ETH`);

  // Verify contract info
  console.log(`NFT名: ${await myNFT.name()}`);
  console.log(`NFTシンボル: ${await myNFT.symbol()}`);
  console.log(`オーナー: ${await myNFT.owner()}`);

  return myNFT;
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });