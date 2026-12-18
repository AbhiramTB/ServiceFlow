export interface RefreshInputDTO {
  refreshToken: string;
}

export interface RefreshOutputDTO {
  accessToken: string;
  refreshToken: string;
}

export interface IRefreshUseCase {
  execute(input: RefreshInputDTO): Promise<RefreshOutputDTO>;
}
