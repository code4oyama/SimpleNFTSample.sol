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