# Token contract addresses

Use these identifiers to verify the asset and network in your wallet. For payment, send funds only to the deposit address or invoice issued for your order. A token contract, mint, jetton master or Stellar issuer identifies the asset.

[Accepted currencies and networks](../integration/api-doc/supported-tokens-and-chains.md) · [Payment fees](../integration/api-doc/api-for-advanced-used/get-fees.md)

## USDC

| Network | Asset identifier | Decimals |
| --- | --- | --- |
| Ethereum | `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48` | 6 |
| BNB Chain | `0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d` | 18 |
| Polygon | `0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359` | 6 |
| Solana | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | 6 |
| HyperEVM | `0xb88339CB7199b77E23DB6E890353E22632Ba630f` | 6 |
| Stellar | `USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN` | 7 |
| Arc (ERC-20 view) | `0x3600000000000000000000000000000000000000` | 6 |
| Base | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | 6 |
| Arbitrum | `0xaf88d065e77c8cC2239327C5EDb3A432268e5831` | 6 |
| Celo | `0xcebA9300f2b948710d2653dD7B07f33A8B32118C` | 6 |

## USDT

| Network | Asset identifier | Decimals |
| --- | --- | --- |
| Ethereum | `0xdAC17F958D2ee523a2206206994597C13D831ec7` | 6 |
| BNB Chain | `0x55d398326f99059fF775485246999027B3197955` | 18 |
| Polygon | `0xc2132D05D31c914a87C6611C10748AEb04B58e8F` | 6 |
| Solana | `Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB` | 6 |
| Arbitrum | `0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9` | 6 |
| Celo | `0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e` | 6 |
| TRON | `TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t` | 6 |
| TON (jetton master, raw) | `0:b113a994b5024a16719f69139328eb759596c38a25f59028b146fecdc3621dfe` | 6 |

## USDT0

| Network | Asset identifier | Decimals |
| --- | --- | --- |
| Stellar | `USDT0:GATISXX6BZ6NC7IKQBY37CJD4SOZL3CYZJWXEDG6JVIY4WBS6KXJHN6Q` | 7 |

## EURC

| Network | Asset identifier | Decimals |
| --- | --- | --- |
| Stellar | `EURC:GDHU6WRG4IEQXM5NZ4BMPKOXHW76MZM4Y2IEMFDVXBSDP6SJY4ITNPP2` | 7 |
| Base | `0x60a3e35cc302bfa44cb288bc5a4f316fdb1adb42` | 6 |

On Arc the ERC-20 view uses 6 decimals and the native USDC balance uses 18. On Stellar match both the asset code and issuer. Native payment coins such as ETH, BTC and SOL have no token contract.
