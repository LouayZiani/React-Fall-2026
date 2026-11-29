export const selectProfileState = (state) => state.profile;
export const selectBankroll = (state) => state.profile.data?.bankroll ?? null;
