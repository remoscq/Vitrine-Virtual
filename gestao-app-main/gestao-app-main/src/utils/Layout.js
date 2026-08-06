
export const onEndReached = (callback) => async ({
  nativeEvent: { layoutMeasurement, contentOffset, contentSize }
}) => {
  const isCloseToViewBottom =
        layoutMeasurement.height + contentOffset.y >= contentSize.height - 2

  if (isCloseToViewBottom) {
    await callback()
  }
}

export const nextPage = async (paginationData, goToNextPage, extraParams = null) => {
  const currentPage = Number(paginationData.page || 1)

  const allPagesLoaded = currentPage === paginationData.last

  if (allPagesLoaded || paginationData.success === false) {
    return
  }

  let params = {
    pagination: { page: currentPage + 1 }
  }

  if (extraParams) {
    params = { ...params, ...extraParams }
  }

  await goToNextPage(params)
}
