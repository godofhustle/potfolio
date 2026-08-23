import { Query, Resolver } from '@nestjs/graphql';
import { Locale } from '../../common/enums/graphql-enums';
import { LocaleArg } from '../../common/graphql/locale.decorator';
import { Profile } from './profile.model';
import { ProfileService } from './profile.service';

@Resolver(() => Profile)
export class ProfileResolver {
  constructor(private readonly profiles: ProfileService) {}

  @Query(() => Profile, { description: 'Профиль специалиста: кто, чем занимается, как связаться.' })
  profile(@LocaleArg() locale: Locale): Promise<Profile> {
    return this.profiles.getProfile(locale);
  }
}
