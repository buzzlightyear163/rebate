import { brand } from '../brand'

export function BrandMark() {
  return (
    <>
      <img src={brand.mark} width="38" height="38" alt="" />
      <span>{brand.name}</span>
    </>
  )
}
