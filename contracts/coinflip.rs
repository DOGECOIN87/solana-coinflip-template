use anchor_lang::prelude::*;
use anchor_lang::system_program;

// IMPORTANT: Replace this with your actual program ID after running `anchor keys sync`
declare_id!("11111111111111111111111111111111");

#[program]
pub mod coinflip {
    use super::*;

    /// Initialize the game vault PDA
    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let vault = &mut ctx.accounts.vault;
        vault.authority = ctx.accounts.authority.key();
        vault.bump = ctx.bumps.vault;
        vault.total_flips = 0;
        vault.total_won = 0;
        vault.total_lost = 0;
        msg!("Vault initialized!");
        Ok(())
    }

    /// Execute a coin flip bet
    pub fn flip(ctx: Context<Flip>, amount: u64, chosen_side: u8) -> Result<()> {
        require!(amount > 0, FlipError::InvalidBetAmount);
        require!(chosen_side <= 1, FlipError::InvalidSide);

        let player = &ctx.accounts.player;
        let vault_account_info = ctx.accounts.vault.to_account_info();

        // Transfer SOL from player to vault
        let cpi_context = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            system_program::Transfer {
                from: player.to_account_info(),
                to: vault_account_info.clone(),
            },
        );
        system_program::transfer(cpi_context, amount)?;

        // Generate pseudo-random outcome
        // NOTE: For production, integrate Switchboard VRF for provably fair randomness
        let clock = Clock::get()?;
        let slot = clock.slot;
        let timestamp = clock.unix_timestamp;
        
        let seed = slot
            .wrapping_add(timestamp as u64)
            .wrapping_add(player.key().to_bytes()[0] as u64)
            .wrapping_add(amount);
        
        let outcome: u8 = (seed % 2) as u8; // 0 = heads, 1 = tails
        let won = outcome == chosen_side;

        let vault = &mut ctx.accounts.vault;
        vault.total_flips += 1;

        if won {
            vault.total_won += 1;
            let payout = amount * 2;
            
            // Transfer 2x from vault to player
            **vault.to_account_info().try_borrow_mut_lamports()? -= payout;
            **player.to_account_info().try_borrow_mut_lamports()? += payout;

            msg!("Player WON! Payout: {} lamports", payout);
        } else {
            vault.total_lost += 1;
            msg!("Player LOST! Vault keeps: {} lamports", amount);
        }

        emit!(FlipResult {
            player: player.key(),
            amount,
            chosen_side,
            outcome,
            won,
            timestamp,
            slot,
        });

        Ok(())
    }

    /// Add funds to the vault (for house bankroll)
    pub fn fund_vault(ctx: Context<FundVault>, amount: u64) -> Result<()> {
        let cpi_context = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            system_program::Transfer {
                from: ctx.accounts.funder.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
            },
        );
        system_program::transfer(cpi_context, amount)?;
        msg!("Vault funded with {} lamports", amount);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Vault::INIT_SPACE,
        seeds = [b"vault"],
        bump
    )]
    pub vault: Account<'info, Vault>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Flip<'info> {
    #[account(
        mut,
        seeds = [b"vault"],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,
    #[account(mut)]
    pub player: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct FundVault<'info> {
    #[account(
        mut,
        seeds = [b"vault"],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,
    #[account(mut)]
    pub funder: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct Vault {
    pub authority: Pubkey,
    pub bump: u8,
    pub total_flips: u64,
    pub total_won: u64,
    pub total_lost: u64,
}

#[event]
pub struct FlipResult {
    pub player: Pubkey,
    pub amount: u64,
    pub chosen_side: u8,
    pub outcome: u8,
    pub won: bool,
    pub timestamp: i64,
    pub slot: u64,
}

#[error_code]
pub enum FlipError {
    #[msg("Invalid bet amount")]
    InvalidBetAmount,
    #[msg("Invalid side - must be 0 (heads) or 1 (tails)")]
    InvalidSide,
}
