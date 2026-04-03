const { ethers } = require("hardhat");

async function main() {
  // デプロイされたコントラクトのアドレス
  const contractAddress = "0xeABe46C77cBc0c2F0B4E233B967E0009b265452e";
  
  // コントラクトに接続
  const MyNFT = await ethers.getContractFactory("MyNFT");
  const myNFT = MyNFT.attach(contractAddress);
  
  console.log("=== NFT所有者リスト ===");
  console.log(`コントラクトアドレス: ${contractAddress}`);
  console.log();
  
  try {
    // Transfer イベントを取得して所有者を追跡
    const filter = myNFT.filters.Transfer();
    const events = await myNFT.queryFilter(filter);
    
    const owners = new Map(); // tokenId -> owner のマップ
    let totalSupply = 0;
    
    for (const event of events) {
      const { from, to, tokenId } = event.args;
      
      // ミント（from が 0x0）の場合
      if (from === ethers.ZeroAddress) {
        owners.set(tokenId.toString(), to);
        totalSupply++;
        console.log(`トークン #${tokenId}: ミント → ${to}`);
      } 
      // 転送の場合
      else {
        owners.set(tokenId.toString(), to);
        console.log(`トークン #${tokenId}: ${from} → ${to}`);
      }
    }
    
    console.log();
    console.log("=== 現在の所有状況 ===");
    console.log(`総発行数: ${totalSupply}`);
    
    // 各アドレスの所有数をカウント
    const ownerCount = new Map();
    for (const [tokenId, owner] of owners.entries()) {
      const count = ownerCount.get(owner) || 0;
      ownerCount.set(owner, count + 1);
    }
    
    console.log();
    console.log("=== アドレス別所有数 ===");
    for (const [owner, count] of ownerCount.entries()) {
      console.log(`${owner}: ${count} NFT`);
    }
    
    console.log();
    console.log("=== トークン別詳細 ===");
    for (const [tokenId, owner] of owners.entries()) {
      try {
        const tokenURI = await myNFT.tokenURI(tokenId);
        console.log(`トークン #${tokenId}:`);
        console.log(`  所有者: ${owner}`);
        console.log(`  URI: ${tokenURI}`);
        console.log();
      } catch (error) {
        console.log(`トークン #${tokenId}: エラー - ${error.message}`);
      }
    }
    
  } catch (error) {
    console.error("エラー:", error.message);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});