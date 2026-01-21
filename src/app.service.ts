import { Injectable, Req } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello alanany!';
  }

  getmashy(): string {
    return 'ماشي  يالعنانى !';
  }

  postgetmashy(bodyparams: any): string {
   
    return 'ماشي post    ! ,' + bodyparams['name'];
  }
}
