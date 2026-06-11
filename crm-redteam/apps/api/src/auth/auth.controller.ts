import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { Public } from '../shared/auth.decorators';
import { AuthService } from './auth.service';
import { loginSchema, refreshSchema } from './auth.schemas';

@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  async login(@Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(loginSchema.parse(body));
    this.setCookies(res, result.accessToken, result.refreshToken);
    return result.safeUser;
  }

  @Public()
  @Post('refresh')
  async refresh(@Body() body: unknown, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const dto = refreshSchema.parse({ refreshToken: req.cookies?.refreshToken, ...(body as object) });
    const result = await this.auth.refresh(dto.refreshToken);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return result.safeUser;
  }

  @Post('logout')
  async logout(@Req() req: Request & { user: { sub: string } }, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.user.sub);
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    return { ok: true };
  }

  private setCookies(res: Response, accessToken: string, refreshToken: string) {
    const secure = process.env.NODE_ENV === 'production';
    res.cookie('accessToken', accessToken, { httpOnly: true, sameSite: 'lax', secure, maxAge: 15 * 60_000 });
    res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'lax', secure, maxAge: 30 * 24 * 60 * 60_000 });
  }
}
