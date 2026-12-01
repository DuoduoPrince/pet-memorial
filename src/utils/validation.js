const CURRENT_YEAR = new Date().getFullYear()

export function validatePetForm(values) {
  const errors = {}
  const name = (values.name || '').trim()
  const birth = String(values.birthYear || '').trim()
  const passing = String(values.passingYear || '').trim()
  const favorite = (values.favoriteThings || '').trim()
  const message = (values.message || '').trim()

  if (!name) errors.name = '请填写宠物名字（1–30 个字）'
  else if (name.length > 30) errors.name = '名字不能超过 30 个字'

  const birthNum = Number(birth)
  if (!birth || !/^\d{4}$/.test(birth) || birthNum < 1900 || birthNum > CURRENT_YEAR) {
    errors.birthYear = `请填写有效的出生年份（1900–${CURRENT_YEAR}）`
  }

  if (passing) {
    const passingNum = Number(passing)
    if (!/^\d{4}$/.test(passing) || passingNum < 1900 || passingNum > CURRENT_YEAR) {
      errors.passingYear = `请填写有效的离世年份（1900–${CURRENT_YEAR}）`
    } else if (!errors.birthYear && passingNum < birthNum) {
      errors.passingYear = '离世年份不能早于出生年份'
    }
  }

  if (!favorite) errors.favoriteThings = '写写它最爱的东西吧（1–60 个字）'
  else if (favorite.length > 60) errors.favoriteThings = '最多 60 个字'

  if (!message) errors.message = '请写下想对它说的话（1–500 个字）'
  else if (message.length > 500) errors.message = '最多 500 个字'

  if (!values.photos || values.photos.length === 0) {
    errors.photos = '请至少上传 1 张照片'
  } else if (values.photos.length > 3) {
    errors.photos = '每份档案最多 3 张照片'
  }

  return errors
}
