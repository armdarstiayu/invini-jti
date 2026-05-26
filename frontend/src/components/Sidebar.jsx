import {
  FaThLarge,
  FaBox,
  FaExchangeAlt,
  FaExclamationTriangle,
  FaFileAlt,
  FaComments,
  FaUsers,
  FaCog
} from 'react-icons/fa'

function Sidebar() {

  const menus = [
    { name: 'Dashboard', icon: <FaThLarge /> },
    { name: 'Inventaris', icon: <FaBox /> },
    { name: 'Pemindahan', icon: <FaExchangeAlt /> },
    { name: 'Kerusakan', icon: <FaExclamationTriangle /> },
    { name: 'Laporan', icon: <FaFileAlt /> },
    { name: 'Live Chat', icon: <FaComments /> },
    { name: 'Pengguna', icon: <FaUsers /> },
    { name: 'Pengaturan', icon: <FaCog /> },
  ]

  return (
    <div className="w-[260px] bg-[#005F7A] min-h-screen text-white flex flex-col p-6">

      <img
        src="/logo.png"
        alt="logo"
        className="w-40 mb-10"
      />

      <div className="space-y-3">

        {menus.map((menu, index) => (
          <button
            key={index}
            className="flex items-center gap-4 w-full px-4 py-4 rounded-xl hover:bg-[#00779A] transition-all"
          >
            {menu.icon}
            <span>{menu.name}</span>
          </button>
        ))}

      </div>

    </div>
  )
}

export default Sidebar