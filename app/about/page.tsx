export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-2xl font-bold text-blue-900">소개 및 면책조항</h1>

      <section className="bg-white rounded-lg border p-6 space-y-3">
        <h2 className="text-lg font-semibold text-blue-900">1. 서비스 목적</h2>
        <p className="text-gray-700 text-sm leading-relaxed">
          본 사이트는 건설·건축 업무 종사자를 위한 참고용 도구입니다. 표준품셈 및 공개 자료를 기반으로
          정리된 단가 정보를 제공하며, 현장 의사결정의 보조 자료로 활용하도록 설계되었습니다.
        </p>
      </section>

      <section className="bg-white rounded-lg border p-6 space-y-4">
        <h2 className="text-lg font-semibold text-blue-900">2. 데이터 출처</h2>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-blue-50">
              <th className="text-left px-3 py-2 border">출처명</th>
              <th className="text-left px-3 py-2 border">발행기관</th>
              <th className="text-left px-3 py-2 border">기준</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="px-3 py-2 border">표준품셈</td>
              <td className="px-3 py-2 border">국토교통부</td>
              <td className="px-3 py-2 border">연도별 고시</td>
            </tr>
            <tr className="bg-gray-50">
              <td className="px-3 py-2 border">건설공사 표준시방서</td>
              <td className="px-3 py-2 border">국토교통부</td>
              <td className="px-3 py-2 border">공개 자료</td>
            </tr>
            <tr>
              <td className="px-3 py-2 border">대한건설협회 자료</td>
              <td className="px-3 py-2 border">대한건설협회</td>
              <td className="px-3 py-2 border">공개 발간물</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="bg-yellow-50 border border-yellow-600 rounded-lg p-6 space-y-3">
        <h2 className="text-lg font-semibold text-yellow-800">3. 책임 한계 (중요)</h2>
        <p className="text-yellow-900 text-sm leading-relaxed">
          본 사이트에서 제공하는 단가 정보는 <strong>참고용</strong>이며, 실제 공사 계약·견적에 직접 사용할 경우
          반드시 건설 전문가의 검토가 필요합니다. 본 서비스는 특정 공사의 공사비를 보증하거나 법적 효력을
          갖는 자료가 아닙니다. 제공 데이터의 활용으로 발생하는 결과에 대해 본 서비스는 책임지지 않습니다.
        </p>
      </section>

      <section className="bg-white rounded-lg border p-6 space-y-3">
        <h2 className="text-lg font-semibold text-blue-900">4. 데이터 최신성</h2>
        <p className="text-gray-700 text-sm leading-relaxed">
          각 단가 데이터에는 기준년도가 명시되어 있습니다. 표준품셈은 매년 개정 고시되므로,
          최신 공식 고시 내용과 차이가 있을 수 있습니다. 단가표 각 항목의 출처 배지를 통해
          기준년도와 출처를 확인하시기 바랍니다.
        </p>
      </section>

      <section className="bg-white rounded-lg border p-6 space-y-3">
        <h2 className="text-lg font-semibold text-blue-900">5. 저작권</h2>
        <p className="text-gray-700 text-sm leading-relaxed">
          본 사이트에서 제공하는 정보는 공개 출처 자료를 정리한 것입니다. 출처를 명시하는 경우
          비영리 목적의 인용이 가능합니다. 단, 상업적 재배포 및 데이터베이스 구축 목적의 대량 수집은
          금지합니다.
        </p>
      </section>
    </div>
  );
}
