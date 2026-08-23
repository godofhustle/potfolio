import { graphql } from './generated';

/**
 * Вся страница — один запрос. Шесть отдельных запросов создали бы водопад на
 * сервере Next.js: каждый следующий ждал бы предыдущего, а посетитель — их всех.
 */
export const CV_PAGE_QUERY = graphql(`
  query CvPage($locale: Locale!) {
    cv(locale: $locale) {
      locale
      generatedAt
      profile {
        id
        fullName
        wordmark
        headline
        tagline
        summary
        location
        seniority
        birthDate
        age
        email
        telegram
        githubUrl
        websiteUrl
        availability
        availabilityNote
        photoUrl
        resumeUrl
        vcardUrl
        socials {
          id
          kind
          label
          handle
          url
        }
        stats {
          id
          key
          value
          label
        }
      }
      skills {
        id
        key
        label
        skills {
          id
          name
          level
          years
        }
      }
      projects {
        id
        slug
        kind
        year
        url
        repoUrl
        stack
        featured
        title
        role
        summary
        body
        highlights
        metrics {
          value
          label
        }
      }
      research {
        id
        slug
        year
        lead
        artifact
        url
        title
        subtitle
        role
        abstract
        contribution
        outcome
        highlights {
          order
          title
          body
        }
      }
      education {
        id
        fromYear
        toYear
        url
        org
        faculty
        degree
        note
      }
      languages {
        id
        code
        level
        name
        note
      }
    }
  }
`);

/** Счётчики визитки. Отдельным запросом — они меняются чаще контента. */
export const CARD_STATS_QUERY = graphql(`
  query CardStats {
    cardStats {
      vcardDownloads
      resumeDownloads
      views
    }
  }
`);

export const SEND_MESSAGE_MUTATION = graphql(`
  mutation SendMessage($input: SendMessageInput!) {
    sendMessage(input: $input) {
      id
      createdAt
      message
    }
  }
`);

export const REGISTER_CARD_VIEW_MUTATION = graphql(`
  mutation RegisterCardView($locale: Locale!, $source: String) {
    registerCardView(locale: $locale, source: $source)
  }
`);
