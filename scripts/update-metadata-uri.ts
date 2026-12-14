// TUAIX — অন-চেইন মেটাডেটার URI আপডেট (লোগো ও বিবরণ যুক্ত করা)
// Solana Playground (beta.solpg.io) এর client.ts-এ চালানোর জন্য, Devnet
import { PublicKey } from "@solana/web3.js";
import {
  TOKEN_2022_PROGRAM_ID,
  tokenMetadataUpdateFieldWithRentTransfer,
  getTokenMetadata,
} from "@solana/spl-token";
import { Field } from "@solana/spl-token-metadata";

const connection = pg.connection;
const payer = pg.wallet.keypair; // TUAIX-এর update authority

const MINT = new PublicKey("e3uPJA3hfEghiWtzxDFVK7PvTkZj8WgMddAC5nh4Cn6");
const URI = "https://raw.githubusercontent.com/engrghm/tuaix-token/main/metadata.json";

console.log("URI আপডেট হচ্ছে...");
const sig = await tokenMetadataUpdateFieldWithRentTransfer(
  connection,
  payer,
  MINT,
  payer,
  Field.Uri,
  URI,
  [],
  undefined,
  TOKEN_2022_PROGRAM_ID
);
console.log("URI আপডেট হয়েছে: " + sig);

const md = await getTokenMetadata(connection, MINT, "confirmed", TOKEN_2022_PROGRAM_ID);
console.log("নাম: " + md?.name + " | সিম্বল: " + md?.symbol);
console.log("URI: " + md?.uri);
