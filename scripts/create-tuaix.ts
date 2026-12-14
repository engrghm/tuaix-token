// TUAIX — Solana Token-2022 (Token Extensions) টোকেন
// নেটওয়ার্ক: Devnet (ফ্রি টেস্টনেট)
// এই স্ক্রিপ্ট দিয়েই TUAIX একবার তৈরি করা হয়েছে (মিন্ট: e3uPJA3hfEghiWtzxDFVK7PvTkZj8WgMddAC5nh4Cn6)।
// আবার চালালে নতুন আরেকটা আলাদা টোকেন তৈরি হবে।
import {
  Keypair,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";
import {
  ExtensionType,
  TOKEN_2022_PROGRAM_ID,
  AuthorityType,
  createInitializeMintInstruction,
  createInitializeMetadataPointerInstruction,
  getMintLen,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  setAuthority,
  TYPE_SIZE,
  LENGTH_SIZE,
} from "@solana/spl-token";
import {
  createInitializeInstruction,
  pack,
  TokenMetadata,
} from "@solana/spl-token-metadata";

const connection = pg.connection;
const payer = pg.wallet.keypair;

// ---- টোকেনের তথ্য ----
const NAME = "Tuaix";
const SYMBOL = "TUAIX";
const URI = ""; // লোগো ও বিবরণের JSON লিংক পরে যোগ করা যাবে
const DECIMALS = 9;
const TOTAL_SUPPLY = BigInt("50000000000000000"); // ৫ কোটি x 10^9

const mintKeypair = Keypair.generate();
const mint = mintKeypair.publicKey;

const metadata: TokenMetadata = {
  updateAuthority: payer.publicKey,
  mint,
  name: NAME,
  symbol: SYMBOL,
  uri: URI,
  additionalMetadata: [],
};

const mintLen = getMintLen([ExtensionType.MetadataPointer]);
const metadataLen = TYPE_SIZE + LENGTH_SIZE + pack(metadata).length;
const lamports = await connection.getMinimumBalanceForRentExemption(mintLen + metadataLen);

console.log("ওয়ালেট: " + payer.publicKey.toBase58());
console.log("টোকেন তৈরি হচ্ছে...");

// ১) মিন্ট অ্যাকাউন্ট + অন-চেইন মেটাডেটা (নাম, সিম্বল) — ফ্রিজ অথরিটি নেই
const tx = new Transaction().add(
  SystemProgram.createAccount({
    fromPubkey: payer.publicKey,
    newAccountPubkey: mint,
    space: mintLen,
    lamports,
    programId: TOKEN_2022_PROGRAM_ID,
  }),
  createInitializeMetadataPointerInstruction(mint, payer.publicKey, mint, TOKEN_2022_PROGRAM_ID),
  createInitializeMintInstruction(mint, DECIMALS, payer.publicKey, null, TOKEN_2022_PROGRAM_ID),
  createInitializeInstruction({
    programId: TOKEN_2022_PROGRAM_ID,
    metadata: mint,
    updateAuthority: payer.publicKey,
    mint,
    mintAuthority: payer.publicKey,
    name: NAME,
    symbol: SYMBOL,
    uri: URI,
  })
);
const sig1 = await sendAndConfirmTransaction(connection, tx, [payer, mintKeypair]);
console.log("টোকেন তৈরি হয়েছে: " + sig1);

// ২) পুরো ৫ কোটি TUAIX নিজের ওয়ালেটে মিন্ট
const ata = await getOrCreateAssociatedTokenAccount(
  connection, payer, mint, payer.publicKey, false, "confirmed", undefined, TOKEN_2022_PROGRAM_ID
);
const sig2 = await mintTo(
  connection, payer, mint, ata.address, payer, TOTAL_SUPPLY, [], undefined, TOKEN_2022_PROGRAM_ID
);
console.log("৫ কোটি TUAIX মিন্ট হয়েছে: " + sig2);

// ৩) মিন্ট অথরিটি চিরতরে বাতিল — সাপ্লাই স্থায়ী
const sig3 = await setAuthority(
  connection, payer, mint, payer, AuthorityType.MintTokens, null, [], undefined, TOKEN_2022_PROGRAM_ID
);
console.log("মিন্ট অথরিটি বাতিল, আর কেউ নতুন TUAIX বানাতে পারবে না: " + sig3);

console.log("TUAIX মিন্ট ঠিকানা: " + mint.toBase58());
console.log("এক্সপ্লোরার: https://explorer.solana.com/address/" + mint.toBase58() + "?cluster=devnet");
