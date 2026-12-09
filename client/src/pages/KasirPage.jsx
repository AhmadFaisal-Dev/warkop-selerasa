import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import BaristaQueuePanel from '../components/kasir/BaristaQueuePanel.jsx'
import KasirCartPanel from '../components/kasir/KasirCartPanel.jsx'
import KasirMenuGrid from '../components/kasir/KasirMenuGrid.jsx'
import KasirSidebar from '../components/kasir/KasirSidebar.jsx'
import { MENU_CATEGORIES, dummyMenus } from '../data/dummyMenus.js'
import { formatTimeWib } from '../utils/formatRupiah.js'

const INITIAL_ORDERS = [
  {
    id: 'order-0001',
    queue_number: 1,
    customer_label: 'Meja 3',
    payment_method: 'QRIS',
    notes: 'Es sedikit untuk Es Kopi Susu',
    total_amount: 51000,
    status: 'Menunggu Barista',
    created_at: new Date().toISOString(),
    items: [
      {
        id: 'order-item-0001-1',
        order_id: 'order-0001',
        menu_id: 'menu-01',
        name: 'Es Kopi Susu',
        quantity: 2,
        unit_price: 18000,
        subtotal: 36000,
      },
      {
        id: 'order-item-0001-2',
        order_id: 'order-0001',
        menu_id: 'menu-06',
        name: 'Pisang Goreng Keju',
        quantity: 1,
        unit_price: 15000,
        subtotal: 15000,
      },
    ],
  },
]

function formatTodayLabel(date) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function KasirPage() {
  const [searchParams] = useSearchParams()
  const [activeView, setActiveView] = useState(
    searchParams.get('view') === 'antrean' ? 'antrean' : 'pos'
  )
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [cartItems, setCartItems] = useState([])
  const [customerLabel, setCustomerLabel] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState('')
  const [orders, setOrders] = useState(INITIAL_ORDERS)
  const [nextQueueNumber, setNextQueueNumber] = useState(2)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const intervalId = setInterval(() => {
      setNow(new Date())
    }, 30000)

    return () => clearInterval(intervalId)
  }, [])

  const todayLabel = useMemo(() => formatTodayLabel(now), [now])
  const currentTimeLabel = useMemo(() => formatTimeWib(now.toISOString()), [now])

  const filteredMenus = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return dummyMenus.filter((menu) => {
      if (!menu.is_active) return false
      const matchesCategory =
        selectedCategory === 'Semua' || menu.category === selectedCategory
      const matchesQuery =
        normalizedQuery === '' ||
        menu.name.toLowerCase().includes(normalizedQuery) ||
        menu.description.toLowerCase().includes(normalizedQuery)
      return matchesCategory && matchesQuery
    })
  }, [selectedCategory, searchQuery])

  const cartQuantityById = useMemo(() => {
    return cartItems.reduce((acc, item) => {
      acc[item.menu_id] = item.quantity
      return acc
    }, {})
  }, [cartItems])

  const { totalAmount, totalQuantity } = useMemo(() => {
    return cartItems.reduce(
      (acc, item) => ({
        totalAmount: acc.totalAmount + item.subtotal,
        totalQuantity: acc.totalQuantity + item.quantity,
      }),
      { totalAmount: 0, totalQuantity: 0 }
    )
  }, [cartItems])

  const waitingOrders = useMemo(
    () => orders.filter((order) => order.status === 'Menunggu Barista'),
    [orders]
  )

  const completedOrders = useMemo(
    () => orders.filter((order) => order.status === 'Selesai'),
    [orders]
  )

  const handleAddMenu = (menu) => {
    if (!menu.is_available) return

    setCartItems((prev) => {
      const existing = prev.find((item) => item.menu_id === menu.id)
      if (existing) {
        return prev.map((item) =>
          item.menu_id === menu.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.unit_price,
              }
            : item
        )
      }

      return [
        ...prev,
        {
          menu_id: menu.id,
          name: menu.name,
          unit_price: menu.price,
          quantity: 1,
          subtotal: menu.price,
        },
      ]
    })
  }

  const handleIncrementItem = (menuId) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.menu_id === menuId
          ? {
              ...item,
              quantity: item.quantity + 1,
              subtotal: (item.quantity + 1) * item.unit_price,
            }
          : item
      )
    )
  }

  const handleDecrementItem = (menuId) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.menu_id === menuId
            ? {
                ...item,
                quantity: item.quantity - 1,
                subtotal: (item.quantity - 1) * item.unit_price,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  const handleRemoveItem = (menuId) => {
    setCartItems((prev) => prev.filter((item) => item.menu_id !== menuId))
  }

  const handleClearCart = () => {
    setCartItems([])
    setFormError('')
  }

  const handleCustomerLabelChange = (value) => {
    setCustomerLabel(value)
    if (formError && value.trim()) {
      setFormError('')
    }
  }

  const handleResetFilters = () => {
    setSelectedCategory('Semua')
    setSearchQuery('')
  }

  const handleSubmitOrder = (event) => {
    event.preventDefault()

    if (cartItems.length === 0) {
      setFormError('Tambahkan minimal 1 menu sebelum menyimpan pesanan.')
      return
    }

    const trimmedCustomer = customerLabel.trim()
    if (!trimmedCustomer) {
      setFormError('Nama pelanggan atau nomor meja wajib diisi.')
      return
    }

    const orderId = `order-${String(nextQueueNumber).padStart(4, '0')}`
    const newOrder = {
      id: orderId,
      queue_number: nextQueueNumber,
      customer_label: trimmedCustomer,
      payment_method: paymentMethod,
      notes: notes.trim(),
      total_amount: totalAmount,
      status: 'Menunggu Barista',
      created_at: new Date().toISOString(),
      items: cartItems.map((item, index) => ({
        id: `${orderId}-item-${index + 1}`,
        order_id: orderId,
        menu_id: item.menu_id,
        name: item.name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.subtotal,
      })),
    }

    setOrders((prev) => [...prev, newOrder])
    setNextQueueNumber((prev) => prev + 1)
    setCartItems([])
    setCustomerLabel('')
    setPaymentMethod('Cash')
    setNotes('')
    setFormError('')
    setActiveView('antrean')
  }

  const handleCompleteOrder = (orderId) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: 'Selesai' } : order
      )
    )
  }

  return (
    <div className="min-h-screen flex bg-surface-base text-ink-primary font-sans">
      <KasirSidebar
        activeView={activeView}
        onChangeView={setActiveView}
        waitingCount={waitingOrders.length}
      />

      <main className="flex-1 min-w-0 p-6 xl:p-8 flex flex-col gap-6">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-default">
          <div className="flex flex-col gap-1">
            <h1 className="text-[28px] leading-9 font-bold text-ink-primary">
              {activeView === 'pos' ? 'Pesanan Baru' : 'Antrean Barista'}
            </h1>
            <p className="text-[13px] text-ink-secondary tabular-nums">
              {todayLabel} • {currentTimeLabel}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-full bg-surface-subtle text-ink-secondary text-xs font-semibold">
              Kasir
            </span>
          </div>
        </header>

        {/* Konten Utama: Mode POS atau Antrean Barista */}
        {activeView === 'pos' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px] gap-6 items-start">
            <KasirMenuGrid
              menus={filteredMenus}
              categories={MENU_CATEGORIES}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onResetFilters={handleResetFilters}
              cartQuantityById={cartQuantityById}
              onAddMenu={handleAddMenu}
            />

            <KasirCartPanel
              cartItems={cartItems}
              totalAmount={totalAmount}
              totalQuantity={totalQuantity}
              nextQueueNumber={nextQueueNumber}
              customerLabel={customerLabel}
              onCustomerLabelChange={handleCustomerLabelChange}
              paymentMethod={paymentMethod}
              onPaymentMethodChange={setPaymentMethod}
              notes={notes}
              onNotesChange={setNotes}
              formError={formError}
              onIncrementItem={handleIncrementItem}
              onDecrementItem={handleDecrementItem}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
              onSubmitOrder={handleSubmitOrder}
            />
          </div>
        ) : (
          <BaristaQueuePanel
            waitingOrders={waitingOrders}
            completedOrders={completedOrders}
            onCompleteOrder={handleCompleteOrder}
            onGoToPos={() => setActiveView('pos')}
          />
        )}
      </main>
    </div>
  )
}

export default KasirPage
