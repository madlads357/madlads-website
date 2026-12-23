// Site-wide links and navigation. Placeholder URLs are marked TODO.

export const nav = [
  { label: "Lore", href: "/lore" },
  { label: "Art", href: "/#art" },
  { label: "MAD LADS", href: "/madlads" },
  { label: "Holders", href: "/#holders" },
];

export const links = {
  // Login buttons: the holder area (Login with Backpack) once NEXT_PUBLIC_HOLDERS_LIVE=1, the homepage
  // Holders section until then.
  login: process.env.NEXT_PUBLIC_HOLDERS_LIVE === "1" ? "/holders" : "/#holders",
  newsletter: "https://news.madlads.com/",
  playlist: "https://open.spotify.com/playlist/21MkOHQncB1NmB2pCp9wss", // the MAD LADS mix (holder area, backpack)
  backpack: "https://backpack.exchange/",
  x: "https://x.com/MadLads",
  discord: "https://discord.gg/madlads",
  magicEden: "https://magiceden.io/marketplace/mad_lads",
  tensor: "https://www.tensor.trade/trade/madlads",
  openSea: "https://opensea.io/collection/mad-lads",
  foxySwap: "https://famousfoxes.com/foxyswap", // Famous Fox Federation — the only P2P trading tool we point people to
  pressKit: "https://drive.google.com/drive/folders/1gTZ2RnkWtsUG_QNn2NUuY3ILzSvIzgeV",
  pressEmail: "mailto:legalmadlads@gmail.com",
  legalEmail: "mailto:legalmadlads@gmail.com",
};

// One Lad on the marketplaces, by its on-chain address (lib/madlads-server.ts, mintOf).
export const itemOnMagicEden = (mint: string) => `https://magiceden.io/item-details/${mint}`;
export const itemOnTensor = (mint: string) => `https://www.tensor.trade/item/${mint}`;
export const itemOnOpenSea = (mint: string) => `https://opensea.io/item/solana/${mint}`;

// Spotify's player for the playlist (components/holder/Playlist.tsx).
export const spotifyEmbed = links.playlist.replace("open.spotify.com/", "open.spotify.com/embed/");

// The header radio (components/RadioButton.tsx): one song, looped. Swap the file in public/audio to change it.
export const radio = { src: "/audio/new-noise.mp3", title: "Refused – New Noise" };
