import jpeg from 'jpeg-js'

// Accept only the small, square JPEG produced by the profile editor. Re-encode
// the pixels so the database never stores EXIF or arbitrary trailing data.
export function avatarBytes(value) {
  if (value === undefined || value === null) return value
  if (typeof value !== 'string' || value.length > 65536 || !/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+={0,2}$/.test(value)) return false
  try {
    const bytes = Buffer.from(value.split(',')[1], 'base64')
    const { data, width, height } = jpeg.decode(bytes, {
      maxResolutionInMP: 0.04, maxMemoryUsageInMB: 8, tolerantDecoding: false,
    })
    if (width !== 192 || height !== 192) return false
    return jpeg.encode({ data, width, height }, 85).data
  } catch {
    return false
  }
}
