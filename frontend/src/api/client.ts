import {
  Configuration,
  HealthApi,
  MeetingTypesApi,
  ResponseError,
  ApiErrorFromJSON,
} from './generated'

const config = new Configuration({ basePath: '' })

export const healthApi = new HealthApi(config)
export const meetingTypesApi = new MeetingTypesApi(config)

export async function readApiError(error: unknown) {
  if (error instanceof ResponseError) {
    return error.response
      .json()
      .then(ApiErrorFromJSON)
      .catch(() => undefined)
  }
}
