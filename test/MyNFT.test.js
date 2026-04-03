// このテストファイルで現在確認している内容（`describe` ごと）
// - Deployment（デプロイ・初期状態の確認）
//   - `owner()`: デプロイ直後の owner が deployer であること
//   - `name()` / `symbol()`: NFT 名とシンボルが期待値どおりであること
//   - `balanceOf(address)`: 初期保有数が 0 であること
//   - 今後追加したいテスト
//     - `supportsInterface(bytes4)`: ERC165 / ERC721 / ERC721Metadata の interfaceId 対応確認
// - Minting（NFT の発行）
//   - `mint(address)`: owner が NFT を mint できること
//   - `mint(address)`: mint のたびに tokenId が連番で増えること
//   - `mint(address)`: non-owner は mint できず revert すること
//   - `mint(address)`: 同一アドレスに複数回 mint できること
//   - `mint(address)`: mint 時に `Transfer` イベントが発火すること
//   - 今後追加したいテスト
//     - `mint(address)`: `renounceOwnership()` 実行後に mint できないこと
// - Token URI（メタデータ URI の取得）
//   - `tokenURI(uint256)`: 存在するトークンで固定 URI を返すこと
//   - `tokenURI(uint256)`: 複数トークンでも同じ URI を返すこと
//   - 今後追加したいテスト
//     - `tokenURI(uint256)`: トークンごとに異なる URI を返す実装にした場合の検証
// - Transfer（NFT の転送）
//   - `transferFrom(address,address,uint256)`: 所有者本人が転送できること
//   - `transferFrom(address,address,uint256)`: 非所有者は無承認で転送できず revert すること
//   - `approve(address,uint256)` + `transferFrom(address,address,uint256)`: 承認済みアドレスが転送できること
//   - 今後追加したいテスト
//     - `safeTransferFrom(address,address,uint256)`: 安全転送の正常系・異常系
//     - `safeTransferFrom(address,address,uint256,bytes)`: `bytes` 付き安全転送
// - Approval（承認設定）
//   - `approve(address,uint256)`: 所有者が単体承認できること
//   - `approve(address,uint256)`: 承認時に `Approval` イベントが発火すること
//   - `setApprovalForAll(address,bool)`: 一括承認を設定できること
//   - 今後追加したいテスト
//     - `approve(address,uint256)`: `address(0)` を指定した承認解除
//     - `setApprovalForAll(address,bool)`: `false` を指定した一括承認解除
// - Ownership（コントラクト所有権の管理）
//   - `transferOwnership(address)`: owner が所有権を移譲できること
//   - `transferOwnership(address)`: non-owner は所有権を移譲できず revert すること
//   - `transferOwnership(address)` + `mint(address)`: 新しい owner が mint できること
//   - 今後追加したいテスト
//     - `renounceOwnership()`: 所有権放棄そのものの確認
// - Edge Cases（境界値・異常系）
//   - `ownerOf(uint256)`: 存在しない tokenId の参照で revert すること
//   - `tokenURI(uint256)`: 存在しない tokenId の参照で revert すること
//   - `mint(address)`: `address(0)` への mint が revert すること
//   - 今後追加したいテスト
//     - `balanceOf(address)`: `address(0)` 指定時の revert 確認

const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MyNFT", function () {
  let myNFT;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    // Get signers
    [owner, addr1, addr2] = await ethers.getSigners();

    // Deploy contract
    const MyNFT = await ethers.getContractFactory("MyNFT");
    myNFT = await MyNFT.deploy();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await myNFT.owner()).to.equal(owner.address);
    });

    it("Should have correct name and symbol", async function () {
      expect(await myNFT.name()).to.equal("MyNFT");
      expect(await myNFT.symbol()).to.equal("MNFT");
    });

    it("Should start with 0 total supply", async function () {
      expect(await myNFT.balanceOf(owner.address)).to.equal(0);
    });
  });

  describe("Minting", function () {
    it("Should allow owner to mint NFT", async function () {
      await myNFT.mint(addr1.address);
      
      expect(await myNFT.balanceOf(addr1.address)).to.equal(1);
      expect(await myNFT.ownerOf(1)).to.equal(addr1.address);
    });

    it("Should increment token ID with each mint", async function () {
      await myNFT.mint(addr1.address);
      await myNFT.mint(addr2.address);
      
      expect(await myNFT.ownerOf(1)).to.equal(addr1.address);
      expect(await myNFT.ownerOf(2)).to.equal(addr2.address);
    });

    it("Should not allow non-owner to mint", async function () {
      await expect(
        myNFT.connect(addr1).mint(addr1.address)
      ).to.be.revertedWithCustomError(myNFT, "OwnableUnauthorizedAccount");
    });

    it("Should mint multiple NFTs to same address", async function () {
      await myNFT.mint(addr1.address);
      await myNFT.mint(addr1.address);
      
      expect(await myNFT.balanceOf(addr1.address)).to.equal(2);
    });

    it("Should emit Transfer event on mint", async function () {
      await expect(myNFT.mint(addr1.address))
        .to.emit(myNFT, "Transfer")
        .withArgs(ethers.ZeroAddress, addr1.address, 1);
    });
  });

  describe("Token URI", function () {
    it("Should return correct token URI", async function () {
      await myNFT.mint(addr1.address);
      
      expect(await myNFT.tokenURI(1)).to.equal("https://example.com/metadata/");
    });

    it("Should return same URI for all tokens", async function () {
      await myNFT.mint(addr1.address);
      await myNFT.mint(addr2.address);
      
      expect(await myNFT.tokenURI(1)).to.equal(await myNFT.tokenURI(2));
    });
  });

  describe("Transfer", function () {
    beforeEach(async function () {
      await myNFT.mint(addr1.address);
    });

    it("Should allow owner to transfer NFT", async function () {
      await myNFT.connect(addr1).transferFrom(addr1.address, addr2.address, 1);
      
      expect(await myNFT.ownerOf(1)).to.equal(addr2.address);
      expect(await myNFT.balanceOf(addr1.address)).to.equal(0);
      expect(await myNFT.balanceOf(addr2.address)).to.equal(1);
    });

    it("Should not allow non-owner to transfer NFT", async function () {
      await expect(
        myNFT.connect(addr2).transferFrom(addr1.address, addr2.address, 1)
      ).to.be.revertedWithCustomError(myNFT, "ERC721InsufficientApproval");
    });

    it("Should allow approved address to transfer NFT", async function () {
      await myNFT.connect(addr1).approve(addr2.address, 1);
      await myNFT.connect(addr2).transferFrom(addr1.address, addr2.address, 1);
      
      expect(await myNFT.ownerOf(1)).to.equal(addr2.address);
    });
  });

  describe("Approval", function () {
    beforeEach(async function () {
      await myNFT.mint(addr1.address);
    });

    it("Should allow owner to approve another address", async function () {
      await myNFT.connect(addr1).approve(addr2.address, 1);
      
      expect(await myNFT.getApproved(1)).to.equal(addr2.address);
    });

    it("Should emit Approval event", async function () {
      await expect(myNFT.connect(addr1).approve(addr2.address, 1))
        .to.emit(myNFT, "Approval")
        .withArgs(addr1.address, addr2.address, 1);
    });

    it("Should allow setting approval for all", async function () {
      await myNFT.connect(addr1).setApprovalForAll(addr2.address, true);
      
      expect(await myNFT.isApprovedForAll(addr1.address, addr2.address)).to.be.true;
    });
  });

  describe("Ownership", function () {
    it("Should allow owner to transfer ownership", async function () {
      await myNFT.transferOwnership(addr1.address);
      
      expect(await myNFT.owner()).to.equal(addr1.address);
    });

    it("Should not allow non-owner to transfer ownership", async function () {
      await expect(
        myNFT.connect(addr1).transferOwnership(addr2.address)
      ).to.be.revertedWithCustomError(myNFT, "OwnableUnauthorizedAccount");
    });

    it("Should allow new owner to mint after ownership transfer", async function () {
      await myNFT.transferOwnership(addr1.address);
      await myNFT.connect(addr1).mint(addr2.address);
      
      expect(await myNFT.ownerOf(1)).to.equal(addr2.address);
    });
  });

  describe("Edge Cases", function () {
    it("Should revert when querying non-existent token", async function () {
      await expect(myNFT.ownerOf(999))
        .to.be.revertedWithCustomError(myNFT, "ERC721NonexistentToken");
    });

    it("Should revert when getting token URI for non-existent token", async function () {
      await expect(myNFT.tokenURI(999))
        .to.be.revertedWithCustomError(myNFT, "ERC721NonexistentToken");
    });

    it("Should handle minting to zero address", async function () {
      await expect(myNFT.mint(ethers.ZeroAddress))
        .to.be.revertedWithCustomError(myNFT, "ERC721InvalidReceiver");
    });
  });
});