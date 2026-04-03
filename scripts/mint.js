const { ethers } = require("hardhat");

async function main() {
  // デプロイされたコントラクトのアドレス
  const contractAddress = "0xeABe46C77cBc0c2F0B4E233B967E0009b265452e";
  
  // コントラクトに接続
  const MyNFT = await ethers.getContractFactory("MyNFT");
  const myNFT = MyNFT.attach(contractAddress);
  
  // 署名者を取得
  const [signer] = await ethers.getSigners();
  console.log(`ミント実行者: ${signer.address}`);
  
  // NFTをミント
  console.log("NFTをミントしています...");
  const tx = await myNFT.mint(signer.address);
  await tx.wait();
  
  console.log(`NFTミント完了! トランザクション: ${tx.hash}`);
  
  // NFTの確認
  const balance = await myNFT.balanceOf(signer.address);
  console.log(`NFT残高: ${balance.toString()}`);
  
  const tokenURI = await myNFT.tokenURI(1);
  console.log(`トークンURI: ${tokenURI}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});