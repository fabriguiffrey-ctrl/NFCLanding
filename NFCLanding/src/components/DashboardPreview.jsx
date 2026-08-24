function DashboardPreview() {
  const points = [
    {
      name: "Mesa 1",
      type: "NFC",
      interactions: 324,
    },
    {
      name: "Mesa 2",
      type: "NFC",
      interactions: 287,
    },
    {
      name: "Mostrador",
      type: "QR",
      interactions: 198,
    },
    {
      name: "Recepción",
      type: "NFC",
      interactions: 156,
    },
  ];

  return (
    <section className="dashboard-preview">

      <div className="container">

        <div className="dashboard-preview__intro">

          <div>
            <span className="section-eyebrow">
              TU NEGOCIO, BAJO CONTROL
            </span>

            <h2>
              Una plataforma para
              <span> entender cada interacción.</span>
            </h2>
          </div>

          <p>
            A medida que tu negocio crece, también puede hacerlo
            tu solución digital. Administrá tus puntos NFC,
            contenidos e interacciones desde un solo lugar.
          </p>

        </div>


        <div className="dashboard">

          {/* SIDEBAR */}

          <aside className="dashboard__sidebar">

            <div className="dashboard__brand">
              NFC<span>.</span>
            </div>

            <nav>

              <a href="#dashboard" className="active">
                <span>▦</span>
                Resumen
              </a>

              <a href="#puntos">
                <span>⌁</span>
                Puntos NFC
              </a>

              <a href="#contenido">
                <span>◫</span>
                Contenido
              </a>

              <a href="#estadisticas">
                <span>↗</span>
                Estadísticas
              </a>

              <a href="#configuracion">
                <span>⚙</span>
                Configuración
              </a>

            </nav>

          </aside>


          {/* MAIN */}

          <div className="dashboard__main">

            <div className="dashboard__topbar">

              <div>
                <span className="dashboard__label">
                  NEGOCIO
                </span>

                <h3>
                  Café Central
                </h3>
              </div>

              <span className="dashboard__status">
                ● Activo
              </span>

            </div>


            {/* METRICS */}

            <div className="dashboard__metrics">

              <div className="metric">
                <span>Interacciones</span>
                <strong>1.248</strong>
                <small>↑ 18% este mes</small>
              </div>

              <div className="metric">
                <span>Reseñas</span>
                <strong>87</strong>
                <small>↑ 12% este mes</small>
              </div>

              <div className="metric">
                <span>Puntos activos</span>
                <strong>6</strong>
                <small>Todos funcionando</small>
              </div>

            </div>


            {/* CHART */}

            <div className="dashboard__chart">

              <div className="dashboard__chart-header">

                <div>
                  <span>
                    Interacciones
                  </span>

                  <strong>
                    Últimos 30 días
                  </strong>
                </div>

                <select defaultValue="30">
                  <option value="30">
                    30 días
                  </option>

                  <option value="7">
                    7 días
                  </option>
                </select>

              </div>


              <div className="chart">

                <div className="chart__grid">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>

                <div className="chart__line">
                  <span className="chart__point p1" />
                  <span className="chart__point p2" />
                  <span className="chart__point p3" />
                  <span className="chart__point p4" />
                  <span className="chart__point p5" />
                  <span className="chart__point p6" />
                  <span className="chart__point p7" />
                </div>

              </div>

            </div>


            {/* NFC POINTS */}

            <div className="dashboard__points">

              <div className="dashboard__points-header">
                <div>
                  <span>
                    Puntos digitales
                  </span>

                  <strong>
                    Rendimiento por ubicación
                  </strong>
                </div>

                <button>
                  Ver todos
                </button>
              </div>


              <div className="points-list">

                {points.map((point) => (
                  <div
                    className="point"
                    key={point.name}
                  >

                    <div className="point__info">

                      <div className="point__icon">
                        ⌁
                      </div>

                      <div>
                        <strong>
                          {point.name}
                        </strong>

                        <span>
                          {point.type}
                        </span>
                      </div>

                    </div>

                    <strong>
                      {point.interactions}
                    </strong>

                  </div>
                ))}

              </div>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}

export default DashboardPreview;