# Copilot Instructions for this repository

- このリポジトリでの説明、ドキュメント、補足コメントは原則 **日本語** で記述する。コード、コマンド、識別子は英語のままでよい。
- このプロジェクトは **Hardhat + OpenZeppelin** を使ったシンプルな **ERC721 NFT** サンプルで、主要コントラクトは `contracts/MyNFT.sol`。
- Solidity は `0.8.20`、JavaScript は **CommonJS** 形式（`require(...)`）を前提にする。

## Contract facts to preserve

- コントラクト名は `MyNFT`、トークン名は `MyNFT`、シンボルは `MNFT`。
- `MyNFT` は `ERC721` と `Ownable` を継承している。
- コンストラクタは `ERC721("MyNFT", "MNFT")` と `Ownable(msg.sender)` を使用している。
- `mint(address to)` は `onlyOwner` 付きで、`_tokenIdCounter` を 1 ずつ増やして `_safeMint(to, _tokenIdCounter)` を実行する。
- `tokenURI(uint256 tokenId)` は `_requireOwned(tokenId)` で存在確認し、現在は固定で `https://example.com/metadata/` を返す。

## Project structure to respect

- `contracts/MyNFT.sol`: ERC721 NFT コントラクト本体
- `test/MyNFT.test.js`: デプロイ、mint、transfer、approval、ownership、edge case を検証するテスト
- `scripts/deploy.js`: デプロイスクリプト
- `scripts/mint.js`: 指定アドレスのコントラクトに対する mint 実行例
- `scripts/listOwners.js`: `Transfer` イベントから所有者一覧を集計する補助スクリプト
- `hardhat.config.js`: `hardhat` / `localhost` / `sepolia` / `mumbai` の設定

## Working conventions

- 既存の依存関係（`hardhat`, `@nomicfoundation/hardhat-toolbox`, `@openzeppelin/contracts`, `dotenv`）を前提に、不要な新規依存は追加しない。
- スクリプトやテストを修正する場合は、既存の日本語ログ出力スタイルに合わせる。
- `scripts/mint.js` と `scripts/listOwners.js` にはハードコードされたコントラクトアドレス（`0xeABe46C77cBc0c2F0B4E233B967E0009b265452e`）があるため、再デプロイ時は整合して更新する。
- コントラクト仕様を変える場合は、対応する `test/MyNFT.test.js` も合わせて更新する。
- 提案や作業手順を示す場合は、まず既存コマンドを優先する：`npm run compile`, `npm test`, `npm run deploy`, `npm run deploy:local`, `npm run deploy:sepolia`, `npm run deploy:mumbai`, `npm run node`。

## Environment variables

`hardhat.config.js` に合わせて以下の環境変数名を使うこと。

- `SEPOLIA_URL`
- `MUMBAI_URL`
- `PRIVATE_KEY`
- `ETHERSCAN_API_KEY`
- `POLYGONSCAN_API_KEY`

## Editing guidance

- 変更は最小限にとどめ、サンプルNFTプロジェクトとして理解しやすい構成を保つ。
- OpenZeppelin v5 系のAPIに合わせた実装を維持する。
- ユーザーから明示的な依頼がない限り、フロントエンド、アップグレード機構、複雑なメタデータ管理は追加しない。

