import { Body, Controller, Get, Param, Post, Query, Res, Req } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('/mashy')
  getmashy(): string {
    return this.appService.getmashy();
  }
  //path prameter
  // @Post('/postmashy/:id/:name')
  // postmashy(@Param() params): string {
  //   return params;
  //   return this.appService.postgetmashy();
  // }

  @Post('/postmashy')
  postmashy(@Body() bodyparams,@Req() req,@Res() res): string {
    return res.send(this.appService.postgetmashy(bodyparams));
  }
}
