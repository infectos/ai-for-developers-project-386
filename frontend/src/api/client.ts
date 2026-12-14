import { Configuration, HealthApi } from './generated'

export const healthApi = new HealthApi(new Configuration({ basePath: '' }))
